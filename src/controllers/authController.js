const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const database = require('../config/database');

class AuthController {
    // Login de usuário
    static async login(req, res) {
        try {
            const { username, password } = req.body;

            if (!username || !password) {
                return res.status(400).json({
                    success: false,
                    message: 'Username e senha são obrigatórios'
                });
            }

            const db = database.getDatabase();

            db.get(
                'SELECT * FROM users WHERE username = ? OR email = ?',
                [username, username],
                async (err, user) => {
                    if (err) {
                        console.error('Erro na consulta:', err);
                        return res.status(500).json({
                            success: false,
                            message: 'Erro interno do servidor'
                        });
                    }

                    if (!user) {
                        return res.status(401).json({
                            success: false,
                            message: 'Credenciais inválidas'
                        });
                    }

                    // Verificar senha
                    const validPassword = await bcrypt.compare(password, user.password_hash);
                    
                    if (!validPassword) {
                        return res.status(401).json({
                            success: false,
                            message: 'Credenciais inválidas'
                        });
                    }

                    // Atualizar último login
                    db.run(
                        'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?',
                        [user.id]
                    );

                    // Gerar token JWT
                    const token = jwt.sign(
                        { 
                            id: user.id, 
                            username: user.username, 
                            role: user.role 
                        },
                        process.env.JWT_SECRET,
                        { expiresIn: '24h' }
                    );

                    res.json({
                        success: true,
                        message: 'Login realizado com sucesso',
                        token,
                        user: {
                            id: user.id,
                            username: user.username,
                            email: user.email,
                            role: user.role
                        }
                    });
                }
            );
        } catch (error) {
            console.error('Erro no login:', error);
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor'
            });
        }
    }

    // Registro de novo usuário (apenas admins)
    static async register(req, res) {
        try {
            const { username, email, password, role = 'funcionario' } = req.body;

            if (!username || !email || !password) {
                return res.status(400).json({
                    success: false,
                    message: 'Username, email e senha são obrigatórios'
                });
            }

            // Validar role
            const validRoles = ['funcionario', 'gerente', 'admin'];
            if (!validRoles.includes(role)) {
                return res.status(400).json({
                    success: false,
                    message: 'Role inválido'
                });
            }

            const db = database.getDatabase();

            // Verificar se usuário já existe
            db.get(
                'SELECT id FROM users WHERE username = ? OR email = ?',
                [username, email],
                async (err, existingUser) => {
                    if (err) {
                        console.error('Erro na consulta:', err);
                        return res.status(500).json({
                            success: false,
                            message: 'Erro interno do servidor'
                        });
                    }

                    if (existingUser) {
                        return res.status(409).json({
                            success: false,
                            message: 'Username ou email já existe'
                        });
                    }

                    // Hash da senha
                    const saltRounds = 10;
                    const passwordHash = await bcrypt.hash(password, saltRounds);

                    // Inserir novo usuário
                    db.run(
                        'INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
                        [username, email, passwordHash, role],
                        function(err) {
                            if (err) {
                                console.error('Erro ao criar usuário:', err);
                                return res.status(500).json({
                                    success: false,
                                    message: 'Erro ao criar usuário'
                                });
                            }

                            res.status(201).json({
                                success: true,
                                message: 'Usuário criado com sucesso',
                                user: {
                                    id: this.lastID,
                                    username,
                                    email,
                                    role
                                }
                            });
                        }
                    );
                }
            );
        } catch (error) {
            console.error('Erro no registro:', error);
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor'
            });
        }
    }

    // Verificar token
    static verifyToken(req, res) {
        res.json({
            success: true,
            message: 'Token válido',
            user: req.user
        });
    }

    // Listar usuários (apenas admins)
    static getUsers(req, res) {
        const db = database.getDatabase();

        db.all(
            'SELECT id, username, email, role, created_at, last_login FROM users ORDER BY created_at DESC',
            [],
            (err, users) => {
                if (err) {
                    console.error('Erro ao buscar usuários:', err);
                    return res.status(500).json({
                        success: false,
                        message: 'Erro interno do servidor'
                    });
                }

                res.json({
                    success: true,
                    users
                });
            }
        );
    }
}

module.exports = AuthController;

