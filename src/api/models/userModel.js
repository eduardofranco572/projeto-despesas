const db = require('../database/database.js');
const bcrypt = require('bcryptjs');

// Modificado para aceitar email e nome (username)
async function createUser({ username, email, password }) {
    
    const passwordHash = await bcrypt.hash(password, 10);

    // Atualizado para incluir USER_EMAIL
    const sql = `INSERT INTO TAB_USER (USER_NAME, USER_EMAIL, USER_PASSWORD) VALUES (?, ?, ?)`;

    return new Promise((resolve, reject) => {
        // Adicionado email aos parâmetros
        db.run(sql, [username, email, passwordHash], function (err) {
            if (err) {
                console.error('Erro ao inserir usuário:', err.message);
                reject(err);
            } else {
                resolve({ id: this.lastID, username: username, email: email });
            }
        });
    });
}

// Nova função para encontrar usuário pelo email (para login)
function findUserByEmail(email) {
    const sql = `SELECT * FROM TAB_USER WHERE USER_EMAIL = ?`;

    return new Promise((resolve, reject) => {
        db.get(sql, [email], (err, row) => {
            if (err) {
                console.error('Erro ao buscar usuário:', err.message);
                reject(err);
            } else {
                resolve(row); // Retorna o usuário (ou undefined se não encontrado)
            }
        });
    });
}

module.exports = {
    createUser,
    findUserByEmail // Exporta a nova função
};