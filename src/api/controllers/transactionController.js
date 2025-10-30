const transactionModel = require('../models/transactionModel');

async function addTransaction(req, res) {
    const { valor, descricao, categoria, data, tipo, userId } = req.body;

    if (!valor || !descricao || !categoria || !data || !tipo || !userId) {
        return res.status(400).json({ message: 'Todos os campos são obrigatórios (incluindo tipo e userId).' });
    }

    try {
        const newTransaction = await transactionModel.createTransaction({
            valor: parseFloat(valor),
            descricao,
            categoria,
            data,
            userId: parseInt(userId, 10),
            tipo
        });

        res.status(201).json({ 
            message: `${tipo.charAt(0).toUpperCase() + tipo.slice(1)} adicionado com sucesso!`, 
            transaction: newTransaction 
        });

    } catch (error) {
        console.error('Erro no controller addTransaction:', error);
        res.status(500).json({ message: 'Erro interno do servidor.', error: error.message });
    }
}

async function getRecentTransactions(req, res) {
    const { userId } = req.query;

    const limit = parseInt(req.query.limit, 10) || 3;
    const offset = parseInt(req.query.offset, 10) || 0;

    if (!userId) {
        return res.status(400).json({ message: 'O ID do usuário é obrigatório.' });
    }

    try {
        const transactions = await transactionModel.findRecentTransactionsByUserId(
            parseInt(userId, 10),
            limit,
            offset
        );
        
        res.status(200).json({ transactions });

    } catch (error) {
        console.error('Erro no controller getRecentTransactions:', error);
        res.status(500).json({ message: 'Erro interno do servidor.', error: error.message });
    }
}

async function getStats(req, res) {
    const { userId } = req.query;

    if (!userId) {
        return res.status(400).json({ message: 'O ID do usuário é obrigatório.' });
    }

    try {
        const stats = await transactionModel.getStatsByUserId(parseInt(userId, 10));
        res.status(200).json(stats);

    } catch (error) {
        console.error('Erro no controller getStats:', error);
        res.status(500).json({ message: 'Erro interno do servidor.', error: error.message });
    }
}

async function getDashboardWidgets(req, res) {
    const { userId } = req.query;

    if (!userId) {
        return res.status(400).json({ message: 'O ID do usuário é obrigatório.' });
    }

    try {
        const widgets = await transactionModel.getDashboardWidgets(parseInt(userId, 10));
        res.status(200).json(widgets);

    } catch (error) {
        console.error('Erro no controller getDashboardWidgets:', error);
        res.status(500).json({ message: 'Erro interno do servidor.', error: error.message });
    }
}

module.exports = {
    addTransaction,
    getRecentTransactions,
    getStats,
    getDashboardWidgets
};