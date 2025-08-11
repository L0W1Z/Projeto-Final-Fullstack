const database = require('../config/database');

class DashboardController {
    // Dados gerais do dashboard
    static async getDashboardData(req, res) {
        try {
            const db = database.getDatabase();

            // Executar todas as consultas em paralelo
            const queries = [
                // Total de usuários
                new Promise((resolve, reject) => {
                    db.get(
                        'SELECT COUNT(*) as total FROM users',
                        [],
                        (err, row) => {
                            if (err) reject(err);
                            else resolve({ totalUsers: row.total });
                        }
                    );
                }),

                // Total de recursos
                new Promise((resolve, reject) => {
                    db.get(
                        'SELECT COUNT(*) as total FROM resources',
                        [],
                        (err, row) => {
                            if (err) reject(err);
                            else resolve({ totalResources: row.total });
                        }
                    );
                }),

                // Recursos por status
                new Promise((resolve, reject) => {
                    db.all(
                        'SELECT status, COUNT(*) as count FROM resources GROUP BY status',
                        [],
                        (err, rows) => {
                            if (err) reject(err);
                            else resolve({ resourcesByStatus: rows });
                        }
                    );
                }),

                // Recursos por tipo
                new Promise((resolve, reject) => {
                    db.all(
                        'SELECT type, COUNT(*) as count FROM resources GROUP BY type',
                        [],
                        (err, rows) => {
                            if (err) reject(err);
                            else resolve({ resourcesByType: rows });
                        }
                    );
                }),

                // Recursos por localização
                new Promise((resolve, reject) => {
                    db.all(
                        'SELECT location, COUNT(*) as count FROM resources GROUP BY location ORDER BY count DESC LIMIT 5',
                        [],
                        (err, rows) => {
                            if (err) reject(err);
                            else resolve({ resourcesByLocation: rows });
                        }
                    );
                }),

                // Atividades recentes
                new Promise((resolve, reject) => {
                    db.all(`
                        SELECT 
                            al.action,
                            al.timestamp,
                            al.ip_address,
                            u.username,
                            r.name as resource_name
                        FROM access_logs al
                        LEFT JOIN users u ON al.user_id = u.id
                        LEFT JOIN resources r ON al.resource_id = r.id
                        ORDER BY al.timestamp DESC
                        LIMIT 10
                    `, [], (err, rows) => {
                        if (err) reject(err);
                        else resolve({ recentActivities: rows });
                    });
                }),

                // Usuários por role
                new Promise((resolve, reject) => {
                    db.all(
                        'SELECT role, COUNT(*) as count FROM users GROUP BY role',
                        [],
                        (err, rows) => {
                            if (err) reject(err);
                            else resolve({ usersByRole: rows });
                        }
                    );
                }),

                // Atividades por dia (últimos 7 dias)
                new Promise((resolve, reject) => {
                    db.all(`
                        SELECT 
                            DATE(timestamp) as date,
                            COUNT(*) as count
                        FROM access_logs
                        WHERE timestamp >= datetime('now', '-7 days')
                        GROUP BY DATE(timestamp)
                        ORDER BY date
                    `, [], (err, rows) => {
                        if (err) reject(err);
                        else resolve({ activitiesByDay: rows });
                    });
                })
            ];

            const results = await Promise.all(queries);
            const dashboardData = Object.assign({}, ...results);

            res.json({
                success: true,
                data: dashboardData
            });

        } catch (error) {
            console.error('Erro ao buscar dados do dashboard:', error);
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor'
            });
        }
    }

    // Logs de atividades com paginação
    static getActivityLogs(req, res) {
        const db = database.getDatabase();
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const offset = (page - 1) * limit;

        // Buscar logs com informações dos usuários e recursos
        db.all(`
            SELECT 
                al.id,
                al.action,
                al.timestamp,
                al.ip_address,
                u.username,
                u.role,
                r.name as resource_name,
                r.type as resource_type
            FROM access_logs al
            LEFT JOIN users u ON al.user_id = u.id
            LEFT JOIN resources r ON al.resource_id = r.id
            ORDER BY al.timestamp DESC
            LIMIT ? OFFSET ?
        `, [limit, offset], (err, logs) => {
            if (err) {
                console.error('Erro ao buscar logs:', err);
                return res.status(500).json({
                    success: false,
                    message: 'Erro interno do servidor'
                });
            }

            // Buscar total de logs para paginação
            db.get(
                'SELECT COUNT(*) as total FROM access_logs',
                [],
                (err, countResult) => {
                    if (err) {
                        console.error('Erro ao contar logs:', err);
                        return res.status(500).json({
                            success: false,
                            message: 'Erro interno do servidor'
                        });
                    }

                    const totalPages = Math.ceil(countResult.total / limit);

                    res.json({
                        success: true,
                        logs,
                        pagination: {
                            currentPage: page,
                            totalPages,
                            totalItems: countResult.total,
                            itemsPerPage: limit
                        }
                    });
                }
            );
        });
    }

    // Alertas de segurança
    static getSecurityAlerts(req, res) {
        const db = database.getDatabase();

        const alerts = [];

        // Verificar recursos em manutenção
        db.all(
            'SELECT COUNT(*) as count FROM resources WHERE status = "manutencao"',
            [],
            (err, maintenanceResult) => {
                if (err) {
                    console.error('Erro ao verificar recursos em manutenção:', err);
                    return res.status(500).json({
                        success: false,
                        message: 'Erro interno do servidor'
                    });
                }

                if (maintenanceResult[0].count > 0) {
                    alerts.push({
                        type: 'warning',
                        title: 'Recursos em Manutenção',
                        message: `${maintenanceResult[0].count} recurso(s) em manutenção`,
                        timestamp: new Date().toISOString()
                    });
                }

                // Verificar recursos inativos
                db.all(
                    'SELECT COUNT(*) as count FROM resources WHERE status = "inativo"',
                    [],
                    (err, inactiveResult) => {
                        if (err) {
                            console.error('Erro ao verificar recursos inativos:', err);
                            return res.status(500).json({
                                success: false,
                                message: 'Erro interno do servidor'
                            });
                        }

                        if (inactiveResult[0].count > 0) {
                            alerts.push({
                                type: 'danger',
                                title: 'Recursos Inativos',
                                message: `${inactiveResult[0].count} recurso(s) inativo(s)`,
                                timestamp: new Date().toISOString()
                            });
                        }

                        // Verificar tentativas de login recentes
                        db.all(`
                            SELECT COUNT(*) as count 
                            FROM access_logs 
                            WHERE action = 'login_failed' 
                            AND timestamp >= datetime('now', '-1 hour')
                        `, [], (err, loginResult) => {
                            if (err) {
                                console.error('Erro ao verificar tentativas de login:', err);
                                return res.status(500).json({
                                    success: false,
                                    message: 'Erro interno do servidor'
                                });
                            }

                            if (loginResult[0].count > 5) {
                                alerts.push({
                                    type: 'danger',
                                    title: 'Tentativas de Login Suspeitas',
                                    message: `${loginResult[0].count} tentativas de login falharam na última hora`,
                                    timestamp: new Date().toISOString()
                                });
                            }

                            res.json({
                                success: true,
                                alerts
                            });
                        });
                    }
                );
            }
        );
    }

    // Estatísticas de performance
    static getPerformanceStats(req, res) {
        const db = database.getDatabase();

        const stats = {
            systemUptime: process.uptime(),
            memoryUsage: process.memoryUsage(),
            timestamp: new Date().toISOString()
        };

        // Adicionar estatísticas do banco de dados
        db.get(`
            SELECT 
                (SELECT COUNT(*) FROM users) as total_users,
                (SELECT COUNT(*) FROM resources) as total_resources,
                (SELECT COUNT(*) FROM access_logs) as total_logs,
                (SELECT COUNT(*) FROM access_logs WHERE timestamp >= datetime('now', '-24 hours')) as logs_last_24h
        `, [], (err, dbStats) => {
            if (err) {
                console.error('Erro ao buscar estatísticas do banco:', err);
                return res.status(500).json({
                    success: false,
                    message: 'Erro interno do servidor'
                });
            }

            stats.database = dbStats;

            res.json({
                success: true,
                stats
            });
        });
    }
}

module.exports = DashboardController;

