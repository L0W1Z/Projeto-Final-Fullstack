const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// Criar diretório do banco se não existir
const dbDir = path.dirname(process.env.DB_PATH || './database/wayne_security.db');
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
}

const dbPath = process.env.DB_PATH || './database/wayne_security.db';

class Database {
    constructor() {
        this.db = new sqlite3.Database(dbPath, (err) => {
            if (err) {
                console.error('Erro ao conectar com o banco de dados:', err.message);
            } else {
                console.log('Conectado ao banco de dados SQLite.');
                this.initTables();
            }
        });
    }

    initTables() {
        // Tabela de usuários
        this.db.run(`
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                role TEXT NOT NULL DEFAULT 'funcionario',
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                last_login DATETIME
            )
        `);

        // Tabela de recursos
        this.db.run(`
            CREATE TABLE IF NOT EXISTS resources (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                type TEXT NOT NULL,
                description TEXT,
                status TEXT NOT NULL DEFAULT 'ativo',
                location TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Tabela de logs de acesso
        this.db.run(`
            CREATE TABLE IF NOT EXISTS access_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                action TEXT NOT NULL,
                resource_id INTEGER,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                ip_address TEXT,
                FOREIGN KEY (user_id) REFERENCES users (id),
                FOREIGN KEY (resource_id) REFERENCES resources (id)
            )
        `);

        // Inserir usuário admin padrão se não existir
        this.createDefaultAdmin();
    }

    createDefaultAdmin() {
        const bcrypt = require('bcrypt');
        const defaultPassword = 'admin123';
        
        bcrypt.hash(defaultPassword, 10, (err, hash) => {
            if (err) {
                console.error('Erro ao criar hash da senha:', err);
                return;
            }

            this.db.run(`
                INSERT OR IGNORE INTO users (username, email, password_hash, role)
                VALUES (?, ?, ?, ?)
            `, ['admin', 'admin@wayneindustries.com', hash, 'admin'], (err) => {
                if (err) {
                    console.error('Erro ao criar usuário admin:', err);
                } else {
                    console.log('Usuário admin criado com sucesso (login: admin, senha: admin123)');
                }
            });
        });

        // Inserir alguns recursos de exemplo
        this.insertSampleResources();
    }

    insertSampleResources() {
        const sampleResources = [
            ['Batcomputer', 'equipamento', 'Computador principal da Batcaverna', 'ativo', 'Batcaverna'],
            ['Batmóvel', 'veiculo', 'Veículo blindado para patrulhamento', 'ativo', 'Garagem Principal'],
            ['Sistema de Alarme Central', 'dispositivo_seguranca', 'Sistema de monitoramento da mansão', 'ativo', 'Sala de Controle'],
            ['Drone de Vigilância', 'veiculo', 'Drone para reconhecimento aéreo', 'manutencao', 'Hangar'],
            ['Servidor de Backup', 'equipamento', 'Servidor para backup de dados críticos', 'ativo', 'Data Center']
        ];

        sampleResources.forEach(resource => {
            this.db.run(`
                INSERT OR IGNORE INTO resources (name, type, description, status, location)
                VALUES (?, ?, ?, ?, ?)
            `, resource);
        });
    }

    getDatabase() {
        return this.db;
    }

    close() {
        this.db.close((err) => {
            if (err) {
                console.error('Erro ao fechar o banco de dados:', err.message);
            } else {
                console.log('Conexão com o banco de dados fechada.');
            }
        });
    }
}

module.exports = new Database();

