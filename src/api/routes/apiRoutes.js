const express = require('express');
const router = express.Router();

const userController = require('../controllers/userController');

// Rota existente
router.post('/signup', userController.signup);

// Nova rota para login
router.post('/login', userController.login);


module.exports = router;