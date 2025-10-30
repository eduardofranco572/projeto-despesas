const db = require('../database/database.js');

/**
 * Cria uma nova transação (ganho ou gasto) no banco de dados.
 * @param {object} transactionData
 * @param {number} transactionData.valor
 * @param {string} transactionData.descricao 
 * @param {string} transactionData.categoria 
 * @param {string} transactionData.data 
 * @param {number} transactionData.userId 
 * @param {string} transactionData.tipo 
 */
async function createTransaction({ valor, descricao, categoria, data, userId, tipo }) {
    const valorPositivo = Math.abs(valor);

    const sql = `
        INSERT INTO TAB_HISTORY (HIS_VALUE, HIS_DESCRIPTION, HIS_TAG, HIS_DATE, USER_ID, HIS_TYPE)
        VALUES (?, ?, ?, ?, ?, ?)
    `;
    
    const params = [valorPositivo, descricao, categoria, data, userId, tipo];

    return new Promise((resolve, reject) => {
        db.run(sql, params, function (err) {
            if (err) {
                console.error('Erro ao inserir transação:', err.message);
                reject(err);
            } else {
                resolve({ 
                    id: this.lastID,
                    valor: valorPositivo,
                    descricao,
                    categoria,
                    data,
                    userId,
                    tipo: tipo
                });
            }
        });
    });
}

/**
 * Busca transações recentes de um usuário.
 * @param {number} userId 
 * @param {number} [limit=3]
 * @param {number} [offset=0]
 */
async function findRecentTransactionsByUserId(userId, limit = 3, offset = 0) {
    const sql = `
        SELECT * FROM TAB_HISTORY
        WHERE USER_ID = ?
        ORDER BY HIS_DATE DESC, HIS_ID DESC
        LIMIT ?
        OFFSET ?
    `;

    return new Promise((resolve, reject) => {
        db.all(sql, [userId, limit, offset], (err, rows) => {
            if (err) {
                console.error('Erro ao buscar transações:', err.message);
                reject(err);
            } else {
                resolve(rows); 
            }
        });
    });
}

/**
 * Calcula as estatísticas (total de ganhos, gastos e saldo) para um usuário.
 * @param {number} userId 
 */
async function getStatsByUserId(userId) {
    const sql = `
        SELECT 
            HIS_TYPE, 
            SUM(HIS_VALUE) as total
        FROM TAB_HISTORY
        WHERE USER_ID = ?
          AND strftime('%Y-%m', HIS_DATE) = strftime('%Y-%m', 'now', 'localtime')
        GROUP BY HIS_TYPE
    `;

    return new Promise((resolve, reject) => {
        db.all(sql, [userId], (err, rows) => {
            if (err) {
                console.error('Erro ao buscar estatísticas:', err.message);
                reject(err);
            } else {
                let stats = {
                    gastos: 0,
                    ganhos: 0,
                    saldo: 0
                };

                rows.forEach(row => {
                    if (row.HIS_TYPE === 'gasto') {
                        stats.gastos = row.total;
                    } else if (row.HIS_TYPE === 'ganho') {
                        stats.ganhos = row.total;
                    }
                });

                stats.saldo = stats.ganhos - stats.gastos;
                resolve(stats);
            }
        });
    });
}

/**
 * Busca os dados para os widgets do dashboard:
 * 1. O maior gasto do mês atual.
 * 2. A soma dos gastos do mês atual vs. mês anterior.
 * @param {number} userId 
 */
async function getDashboardWidgets(userId) {
    
    const biggestExpenseQuery = `
        SELECT 
            HIS_DESCRIPTION as description, 
            HIS_VALUE as value
        FROM TAB_HISTORY
        WHERE USER_ID = ?
          AND HIS_TYPE = 'gasto'
          AND strftime('%Y-%m', HIS_DATE) = strftime('%Y-%m', 'now', 'localtime')
        ORDER BY HIS_VALUE DESC
        LIMIT 1
    `;

    const monthlyComparisonQuery = `
        SELECT 
            strftime('%Y-%m', HIS_DATE) as month,
            SUM(HIS_VALUE) as total
        FROM TAB_HISTORY
        WHERE USER_ID = ? 
          AND HIS_TYPE = 'gasto'
          AND strftime('%Y-%m', HIS_DATE) IN (
              strftime('%Y-%m', 'now', 'localtime'), 
              strftime('%Y-%m', 'now', 'localtime', '-1 month')
          )
        GROUP BY month
    `;

    const p1 = new Promise((resolve, reject) => {
        db.get(biggestExpenseQuery, [userId], (err, row) => {
            if (err) reject(err);
            else resolve(row);
        });
    });

    const p2 = new Promise((resolve, reject) => {
        db.all(monthlyComparisonQuery, [userId], (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });

    try {
        const [biggestExpense, monthlyRows] = await Promise.all([p1, p2]);

        const currentMonthStr = new Date().toISOString().slice(0, 7);
        const d = new Date();
        d.setMonth(d.getMonth() - 1);
        const previousMonthStr = d.toISOString().slice(0, 7);

        let monthlyComparison = {
            current: 0,
            previous: 0
        };

        if (monthlyRows) {
            for (const row of monthlyRows) {
                if (row.month === currentMonthStr) {
                    monthlyComparison.current = row.total;
                } else if (row.month === previousMonthStr) {
                    monthlyComparison.previous = row.total;
                }
            }
        }

        return {
            biggestExpense: biggestExpense || null,
            monthlyComparison: monthlyComparison
        };

    } catch (error) {
        console.error('Erro ao buscar widgets do dashboard:', error);
        throw error;
    }
}

module.exports = {
    createTransaction,
    findRecentTransactionsByUserId,
    getStatsByUserId,
    getDashboardWidgets
};
