require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware básico
app.use(cors({ origin: '*', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir arquivos estáticos
app.use(express.static(path.join(__dirname, 'public')));

// Middleware para capturar IP
app.use((req, res, next) => {
    req.ip = req.headers['x-forwarded-for'] || 
             req.connection.remoteAddress || 
             req.socket.remoteAddress ||
             (req.connection.socket ? req.connection.socket.remoteAddress : null);
    next();
});

// Inicializar banco de dados
try {
    require('./src/config/database');
    console.log('Banco de dados inicializado com sucesso');
} catch (error) {
    console.error('Erro ao inicializar banco:', error);
}

// Rotas da API
try {
    const authRoutes = require('./src/routes/auth');
    const resourceRoutes = require('./src/routes/resources');
    const dashboardRoutes = require('./src/routes/dashboard');
    
    app.use('/api/auth', authRoutes);
    app.use('/api/resources', resourceRoutes);
    app.use('/api/dashboard', dashboardRoutes);
    console.log('Rotas da API carregadas com sucesso');
} catch (error) {
    console.error('Erro ao carregar rotas:', error);
}

// Rotas para páginas
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'login.html'));
});

app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'dashboard.html'));
});

app.get('/resources', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'resources.html'));
});

// Middleware de erro
app.use((err, req, res, next) => {
    console.error('Erro:', err);
    res.status(500).json({
        success: false,
        message: 'Erro interno do servidor'
    });
});

// Rota 404
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        message: 'Rota não encontrada'
    });
});

// Iniciar servidor
app.listen(PORT, '0.0.0.0', () => {
    console.log(`
╔══════════════════════════════════════════════════════════════╗
║                    INDÚSTRIAS WAYNE                          ║
║              Sistema de Gerenciamento de Segurança          ║
╠══════════════════════════════════════════════════════════════╣
║  Servidor rodando em: http://localhost:${PORT}                   ║
║  Ambiente: ${process.env.NODE_ENV || 'development'}                              ║
║                                                              ║
║  Credenciais padrão:                                         ║
║  Username: admin                                             ║
║  Senha: admin123                                             ║
╚══════════════════════════════════════════════════════════════╝
    `);
});

module.exports = app;

