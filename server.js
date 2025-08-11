require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

// Importar rotas
const authRoutes = require('./src/routes/auth');
const resourceRoutes = require('./src/routes/resources');
const dashboardRoutes = require('./src/routes/dashboard');

// Inicializar banco de dados
require('./src/config/database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
    origin: '*', // Permitir todas as origens para desenvolvimento
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir arquivos estáticos
app.use(express.static(path.join(__dirname, 'public')));
app.use('/views', express.static(path.join(__dirname, 'views')));

// Middleware para capturar IP do cliente
app.use((req, res, next) => {
    req.ip = req.headers['x-forwarded-for'] || 
             req.connection.remoteAddress || 
             req.socket.remoteAddress ||
             (req.connection.socket ? req.connection.socket.remoteAddress : null);
    next();
});

// Rotas da API
app.use('/api/auth', authRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Rota para servir a página principal
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

// Rota para página de login
app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'login.html'));
});

// Rota para dashboard
app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'dashboard.html'));
});

// Rota para gestão de recursos
app.get('/resources', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'resources.html'));
});

// Middleware de tratamento de erros
app.use((err, req, res, next) => {
    console.error('Erro não tratado:', err);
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

// Tratamento de sinais para encerramento gracioso
process.on('SIGINT', () => {
    console.log('\nEncerrando servidor...');
    process.exit(0);
});

process.on('SIGTERM', () => {
    console.log('\nEncerrando servidor...');
    process.exit(0);
});

module.exports = app;

