# Sistema de Gerenciamento de Segurança - Indústrias Wayne

Um sistema web fullstack completo para gerenciamento de segurança, desenvolvido com Node.js, Express, SQLite, Bootstrap e JavaScript.

## 🚀 Funcionalidades

### 🔐 Sistema de Controle de Acesso
- **Autenticação JWT** com diferentes níveis de permissão
- **Três tipos de usuário**: Funcionário, Gerente e Administrador
- **Controle de sessão** com timeout automático
- **Logs de atividade** detalhados

### 📦 Gestão de Recursos
- **CRUD completo** para equipamentos, veículos e dispositivos de segurança
- **Filtros avançados** por tipo, status e localização
- **Busca** por nome ou descrição
- **Status de recursos**: Ativo, Manutenção, Inativo

### 📊 Dashboard de Visualização
- **Métricas em tempo real** com gráficos interativos
- **Alertas de segurança** automáticos
- **Atividades recentes** com histórico completo
- **Estatísticas** por localização, tipo e status

## 🛠️ Tecnologias Utilizadas

### Backend
- **Node.js** - Runtime JavaScript
- **Express.js** - Framework web
- **SQLite** - Banco de dados
- **bcrypt** - Hash de senhas
- **jsonwebtoken** - Autenticação JWT
- **cors** - Cross-Origin Resource Sharing

### Frontend
- **HTML5** - Estrutura das páginas
- **Bootstrap 5** - Framework CSS responsivo
- **JavaScript** - Interatividade
- **Chart.js** - Gráficos e visualizações
- **Font Awesome** - Ícones

## 📋 Pré-requisitos

- **Node.js** versão 16 ou superior
- **npm** (incluído com Node.js)

## 🔧 Instalação

1. **Clone ou baixe o projeto**
   ```bash
   # Se usando Git
   git clone <url-do-repositorio>
   cd wayne-security-system
   
   # Ou extraia o arquivo ZIP baixado
   ```

2. **Instale as dependências**
   ```bash
   npm install
   ```

3. **Configure o ambiente** (opcional)
   ```bash
   # O arquivo .env já está configurado com valores padrão
   # Você pode editá-lo se necessário
   ```

4. **Inicie o servidor**
   ```bash
   npm start
   ```

5. **Acesse o sistema**
   ```
   http://localhost:3000
   ```

## 👤 Credenciais Padrão

- **Usuário**: `admin`
- **Senha**: `admin123`
- **Role**: Administrador (acesso completo)

## 📁 Estrutura do Projeto

```
wayne-security-system/
├── src/
│   ├── config/
│   │   └── database.js          # Configuração do SQLite
│   ├── controllers/
│   │   ├── authController.js    # Controlador de autenticação
│   │   ├── resourceController.js # Controlador de recursos
│   │   └── dashboardController.js # Controlador do dashboard
│   ├── middleware/
│   │   └── auth.js              # Middleware de autenticação
│   └── routes/
│       ├── auth.js              # Rotas de autenticação
│       ├── resources.js         # Rotas de recursos
│       └── dashboard.js         # Rotas do dashboard
├── public/
│   ├── css/
│   │   └── style.css            # Estilos personalizados
│   └── js/
│       └── auth.js              # JavaScript de autenticação
├── views/
│   ├── index.html               # Página inicial
│   ├── login.html               # Página de login
│   ├── dashboard.html           # Dashboard principal
│   └── resources.html           # Gestão de recursos
├── database/
│   └── wayne_security.db        # Banco de dados SQLite
├── server.js                    # Servidor principal
├── server-simple.js             # Servidor simplificado (recomendado)
├── package.json                 # Dependências do projeto
└── .env                         # Variáveis de ambiente
```

## 🔑 Níveis de Acesso

### 👤 Funcionário
- Visualizar dashboard
- Visualizar recursos
- Acesso limitado aos logs

### 👨‍💼 Gerente
- Todas as permissões de funcionário
- Criar e editar recursos
- Visualizar logs de atividade completos

### 👨‍💻 Administrador
- Todas as permissões de gerente
- Excluir recursos
- Gerenciar usuários
- Acesso a estatísticas de performance

## 📊 Banco de Dados

### Tabelas Principais

#### `users`
- `id` - Identificador único
- `username` - Nome de usuário
- `email` - Email do usuário
- `password_hash` - Hash da senha
- `role` - Nível de acesso (funcionario, gerente, admin)
- `created_at` - Data de criação
- `last_login` - Último login

#### `resources`
- `id` - Identificador único
- `name` - Nome do recurso
- `type` - Tipo (equipamento, veiculo, dispositivo_seguranca)
- `description` - Descrição
- `status` - Status (ativo, manutencao, inativo)
- `location` - Localização
- `created_at` - Data de criação
- `updated_at` - Data de atualização

#### `access_logs`
- `id` - Identificador único
- `user_id` - ID do usuário
- `action` - Ação realizada
- `resource_id` - ID do recurso (se aplicável)
- `timestamp` - Data e hora
- `ip_address` - Endereço IP

## 🌐 API Endpoints

### Autenticação
- `POST /api/auth/login` - Fazer login
- `POST /api/auth/register` - Registrar usuário (admin)
- `GET /api/auth/verify` - Verificar token
- `GET /api/auth/users` - Listar usuários (admin)

### Recursos
- `GET /api/resources` - Listar recursos
- `GET /api/resources/:id` - Buscar recurso por ID
- `POST /api/resources` - Criar recurso (gerente+)
- `PUT /api/resources/:id` - Atualizar recurso (gerente+)
- `DELETE /api/resources/:id` - Excluir recurso (admin)
- `GET /api/resources/stats/overview` - Estatísticas

### Dashboard
- `GET /api/dashboard/data` - Dados do dashboard
- `GET /api/dashboard/logs` - Logs de atividade (gerente+)
- `GET /api/dashboard/alerts` - Alertas de segurança
- `GET /api/dashboard/performance` - Estatísticas de performance (admin)

## 🎨 Personalização

### Cores do Tema Wayne Industries
```css
:root {
    --wayne-primary: #1a1a1a;    /* Preto principal */
    --wayne-secondary: #ffd700;   /* Dourado */
    --wayne-accent: #0066cc;      /* Azul */
    --wayne-dark: #000000;        /* Preto escuro */
    --wayne-light: #f8f9fa;       /* Cinza claro */
}
```

### Modificando Estilos
- Edite `/public/css/style.css` para personalizar a aparência
- Use as classes CSS personalizadas como `.wayne-card`, `.btn-wayne-primary`

## 🔧 Configuração Avançada

### Variáveis de Ambiente (.env)
```env
PORT=3000                                    # Porta do servidor
JWT_SECRET=wayne_industries_super_secret_key # Chave JWT
DB_PATH=./database/wayne_security.db         # Caminho do banco
NODE_ENV=development                         # Ambiente
```

### Adicionando Novos Usuários
```javascript
// Via API (requer admin logado)
POST /api/auth/register
{
    "username": "novo_usuario",
    "email": "usuario@wayne.com",
    "password": "senha123",
    "role": "funcionario"
}
```

## 🚀 Deploy em Produção

### Preparação
1. Altere `NODE_ENV=production` no `.env`
2. Use uma chave JWT mais segura
3. Configure HTTPS
4. Use um banco de dados mais robusto (PostgreSQL, MySQL)

### Exemplo com PM2
```bash
npm install -g pm2
pm2 start server-simple.js --name "wayne-security"
pm2 startup
pm2 save
```

## 🐛 Solução de Problemas

### Erro de Conexão com Banco
```bash
# Verifique se o diretório database existe
mkdir -p database

# Reinicie o servidor
npm start
```

### Problemas de Permissão
```bash
# Verifique as permissões do diretório
chmod 755 database/
```

### Erro de Dependências
```bash
# Limpe o cache e reinstale
rm -rf node_modules package-lock.json
npm install
```

## 📝 Logs e Monitoramento

### Logs do Sistema
- Todos os acessos são registrados na tabela `access_logs`
- Logs de erro aparecem no console do servidor
- Use `console.log` para debug durante desenvolvimento

### Monitoramento
- Dashboard mostra métricas em tempo real
- Alertas automáticos para recursos em manutenção
- Estatísticas de performance disponíveis para admins

## 🔒 Segurança

### Medidas Implementadas
- **Hash de senhas** com bcrypt
- **Tokens JWT** com expiração
- **Validação de entrada** em todas as APIs
- **Controle de acesso** baseado em roles
- **Logs de auditoria** completos

### Recomendações Adicionais
- Use HTTPS em produção
- Implemente rate limiting
- Configure firewall adequadamente
- Faça backups regulares do banco

## 📞 Suporte

Para dúvidas ou problemas:
1. Verifique a seção de solução de problemas
2. Consulte os logs do servidor
3. Teste com as credenciais padrão

## 📄 Licença

Este projeto foi desenvolvido para demonstração e pode ser usado livremente para fins educacionais e comerciais.

---

**Desenvolvido para as Indústrias Wayne** 🦇
*"Because Gotham needs better security management"*

