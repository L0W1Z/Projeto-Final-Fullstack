const jwt = require('jsonwebtoken');
const database = require('../config/database');

// Middleware para verificar token JWT
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
        return res.status(401).json({ 
            success: false, 
            message: 'Token de acesso requerido' 
        });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ 
                success: false, 
                message: 'Token inválido ou expirado' 
            });
        }
        
        req.user = user;
        next();
    });
};

// Middleware para verificar permissões por role
const authorizeRole = (allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ 
                success: false, 
                message: 'Usuário não autenticado' 
            });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ 
                success: false, 
                message: 'Acesso negado. Permissões insuficientes.' 
            });
        }

        next();
    };
};

// Middleware para log de atividades
const logActivity = (action) => {
    return (req, res, next) => {
        const db = database.getDatabase();
        const userId = req.user ? req.user.id : null;
        const resourceId = req.params.id || null;
        const ipAddress = req.ip || req.connection.remoteAddress;

        db.run(`
            INSERT INTO access_logs (user_id, action, resource_id, ip_address)
            VALUES (?, ?, ?, ?)
        `, [userId, action, resourceId, ipAddress], (err) => {
            if (err) {
                console.error('Erro ao registrar log de atividade:', err);
            }
        });

        next();
    };
};

module.exports = {
    authenticateToken,
    authorizeRole,
    logActivity
};

