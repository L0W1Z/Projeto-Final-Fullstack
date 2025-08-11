const database = require('../config/database');

class ResourceController {
    // Listar todos os recursos com filtros
    static getResources(req, res) {
        const db = database.getDatabase();
        const { type, status, location, search } = req.query;
        
        let query = 'SELECT * FROM resources WHERE 1=1';
        let params = [];

        // Aplicar filtros
        if (type) {
            query += ' AND type = ?';
            params.push(type);
        }

        if (status) {
            query += ' AND status = ?';
            params.push(status);
        }

        if (location) {
            query += ' AND location LIKE ?';
            params.push(`%${location}%`);
        }

        if (search) {
            query += ' AND (name LIKE ? OR description LIKE ?)';
            params.push(`%${search}%`, `%${search}%`);
        }

        query += ' ORDER BY created_at DESC';

        db.all(query, params, (err, resources) => {
            if (err) {
                console.error('Erro ao buscar recursos:', err);
                return res.status(500).json({
                    success: false,
                    message: 'Erro interno do servidor'
                });
            }

            res.json({
                success: true,
                resources
            });
        });
    }

    // Buscar recurso por ID
    static getResourceById(req, res) {
        const db = database.getDatabase();
        const { id } = req.params;

        db.get(
            'SELECT * FROM resources WHERE id = ?',
            [id],
            (err, resource) => {
                if (err) {
                    console.error('Erro ao buscar recurso:', err);
                    return res.status(500).json({
                        success: false,
                        message: 'Erro interno do servidor'
                    });
                }

                if (!resource) {
                    return res.status(404).json({
                        success: false,
                        message: 'Recurso não encontrado'
                    });
                }

                res.json({
                    success: true,
                    resource
                });
            }
        );
    }

    // Criar novo recurso
    static createResource(req, res) {
        const db = database.getDatabase();
        const { name, type, description, status = 'ativo', location } = req.body;

        if (!name || !type) {
            return res.status(400).json({
                success: false,
                message: 'Nome e tipo são obrigatórios'
            });
        }

        // Validar tipo
        const validTypes = ['equipamento', 'veiculo', 'dispositivo_seguranca'];
        if (!validTypes.includes(type)) {
            return res.status(400).json({
                success: false,
                message: 'Tipo inválido. Use: equipamento, veiculo ou dispositivo_seguranca'
            });
        }

        // Validar status
        const validStatuses = ['ativo', 'manutencao', 'inativo'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Status inválido. Use: ativo, manutencao ou inativo'
            });
        }

        db.run(
            'INSERT INTO resources (name, type, description, status, location) VALUES (?, ?, ?, ?, ?)',
            [name, type, description, status, location],
            function(err) {
                if (err) {
                    console.error('Erro ao criar recurso:', err);
                    return res.status(500).json({
                        success: false,
                        message: 'Erro ao criar recurso'
                    });
                }

                res.status(201).json({
                    success: true,
                    message: 'Recurso criado com sucesso',
                    resource: {
                        id: this.lastID,
                        name,
                        type,
                        description,
                        status,
                        location
                    }
                });
            }
        );
    }

    // Atualizar recurso
    static updateResource(req, res) {
        const db = database.getDatabase();
        const { id } = req.params;
        const { name, type, description, status, location } = req.body;

        // Verificar se recurso existe
        db.get(
            'SELECT * FROM resources WHERE id = ?',
            [id],
            (err, resource) => {
                if (err) {
                    console.error('Erro ao buscar recurso:', err);
                    return res.status(500).json({
                        success: false,
                        message: 'Erro interno do servidor'
                    });
                }

                if (!resource) {
                    return res.status(404).json({
                        success: false,
                        message: 'Recurso não encontrado'
                    });
                }

                // Validar tipo se fornecido
                if (type) {
                    const validTypes = ['equipamento', 'veiculo', 'dispositivo_seguranca'];
                    if (!validTypes.includes(type)) {
                        return res.status(400).json({
                            success: false,
                            message: 'Tipo inválido. Use: equipamento, veiculo ou dispositivo_seguranca'
                        });
                    }
                }

                // Validar status se fornecido
                if (status) {
                    const validStatuses = ['ativo', 'manutencao', 'inativo'];
                    if (!validStatuses.includes(status)) {
                        return res.status(400).json({
                            success: false,
                            message: 'Status inválido. Use: ativo, manutencao ou inativo'
                        });
                    }
                }

                // Atualizar apenas campos fornecidos
                const updates = {};
                if (name !== undefined) updates.name = name;
                if (type !== undefined) updates.type = type;
                if (description !== undefined) updates.description = description;
                if (status !== undefined) updates.status = status;
                if (location !== undefined) updates.location = location;

                if (Object.keys(updates).length === 0) {
                    return res.status(400).json({
                        success: false,
                        message: 'Nenhum campo para atualizar'
                    });
                }

                const setClause = Object.keys(updates).map(key => `${key} = ?`).join(', ');
                const values = Object.values(updates);
                values.push(id);

                db.run(
                    `UPDATE resources SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
                    values,
                    function(err) {
                        if (err) {
                            console.error('Erro ao atualizar recurso:', err);
                            return res.status(500).json({
                                success: false,
                                message: 'Erro ao atualizar recurso'
                            });
                        }

                        res.json({
                            success: true,
                            message: 'Recurso atualizado com sucesso'
                        });
                    }
                );
            }
        );
    }

    // Deletar recurso
    static deleteResource(req, res) {
        const db = database.getDatabase();
        const { id } = req.params;

        // Verificar se recurso existe
        db.get(
            'SELECT * FROM resources WHERE id = ?',
            [id],
            (err, resource) => {
                if (err) {
                    console.error('Erro ao buscar recurso:', err);
                    return res.status(500).json({
                        success: false,
                        message: 'Erro interno do servidor'
                    });
                }

                if (!resource) {
                    return res.status(404).json({
                        success: false,
                        message: 'Recurso não encontrado'
                    });
                }

                db.run(
                    'DELETE FROM resources WHERE id = ?',
                    [id],
                    function(err) {
                        if (err) {
                            console.error('Erro ao deletar recurso:', err);
                            return res.status(500).json({
                                success: false,
                                message: 'Erro ao deletar recurso'
                            });
                        }

                        res.json({
                            success: true,
                            message: 'Recurso deletado com sucesso'
                        });
                    }
                );
            }
        );
    }

    // Estatísticas dos recursos
    static getResourceStats(req, res) {
        const db = database.getDatabase();

        // Buscar estatísticas em paralelo
        const queries = [
            // Total por tipo
            new Promise((resolve, reject) => {
                db.all(
                    'SELECT type, COUNT(*) as count FROM resources GROUP BY type',
                    [],
                    (err, rows) => {
                        if (err) reject(err);
                        else resolve({ byType: rows });
                    }
                );
            }),
            // Total por status
            new Promise((resolve, reject) => {
                db.all(
                    'SELECT status, COUNT(*) as count FROM resources GROUP BY status',
                    [],
                    (err, rows) => {
                        if (err) reject(err);
                        else resolve({ byStatus: rows });
                    }
                );
            }),
            // Total por localização
            new Promise((resolve, reject) => {
                db.all(
                    'SELECT location, COUNT(*) as count FROM resources GROUP BY location ORDER BY count DESC LIMIT 10',
                    [],
                    (err, rows) => {
                        if (err) reject(err);
                        else resolve({ byLocation: rows });
                    }
                );
            }),
            // Total geral
            new Promise((resolve, reject) => {
                db.get(
                    'SELECT COUNT(*) as total FROM resources',
                    [],
                    (err, row) => {
                        if (err) reject(err);
                        else resolve({ total: row.total });
                    }
                );
            })
        ];

        Promise.all(queries)
            .then(results => {
                const stats = Object.assign({}, ...results);
                res.json({
                    success: true,
                    stats
                });
            })
            .catch(err => {
                console.error('Erro ao buscar estatísticas:', err);
                res.status(500).json({
                    success: false,
                    message: 'Erro interno do servidor'
                });
            });
    }
}

module.exports = ResourceController;

