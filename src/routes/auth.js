const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/authController');
const { authenticateToken, authorizeRole, logActivity } = require('../middleware/auth');

// Rota de login
router.post('/login', logActivity('login_attempt'), AuthController.login);

// Rota de registro (apenas admins)
router.post('/register', 
    authenticateToken, 
    authorizeRole(['admin']), 
    logActivity('user_registration'),
    AuthController.register
);

// Verificar token
router.get('/verify', authenticateToken, AuthController.verifyToken);

// Listar usuários (apenas admins)
router.get('/users', 
    authenticateToken, 
    authorizeRole(['admin']), 
    logActivity('view_users'),
    AuthController.getUsers
);

module.exports = router;

