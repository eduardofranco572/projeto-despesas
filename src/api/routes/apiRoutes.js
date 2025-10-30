const express = require('express');
const router = express.Router();

const userController = require('../controllers/userController');
const transactionController = require('../controllers/transactionController');

// Rotas
router.post('/signup', userController.signup);
router.post('/login', userController.login);

router.get('/stats', transactionController.getStats);
router.get('/dashboard-widgets', transactionController.getDashboardWidgets);

router.post('/transactions', transactionController.addTransaction);
router.get('/transactions', transactionController.getRecentTransactions);


module.exports = router;