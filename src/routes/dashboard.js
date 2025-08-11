const express = require('express');
const router = express.Router();
const DashboardController = require('../controllers/dashboardController');
const { authenticateToken, authorizeRole, logActivity } = require('../middleware/auth');

// Dados gerais do dashboard
router.get('/data', 
    authenticateToken, 
    logActivity('view_dashboard'),
    DashboardController.getDashboardData
);

// Logs de atividades
router.get('/logs', 
    authenticateToken, 
    authorizeRole(['gerente', 'admin']), 
    logActivity('view_activity_logs'),
    DashboardController.getActivityLogs
);

// Alertas de segurança
router.get('/alerts', 
    authenticateToken, 
    logActivity('view_security_alerts'),
    DashboardController.getSecurityAlerts
);

// Estatísticas de performance
router.get('/performance', 
    authenticateToken, 
    authorizeRole(['admin']), 
    logActivity('view_performance_stats'),
    DashboardController.getPerformanceStats
);

module.exports = router;

