# 🚀 Guia de Instalação Rápida

## Pré-requisitos
- Node.js 16+ instalado
- npm (incluído com Node.js)

## Instalação em 3 Passos

### 1. Preparar o Projeto
```bash
# Extrair arquivos (se baixou ZIP) ou clonar repositório
cd wayne-security-system

# Instalar dependências
npm install
```

### 2. Iniciar o Servidor
```bash
# Usar o servidor simplificado (recomendado)
node server-simple.js

# OU usar o servidor principal
npm start
```

### 3. Acessar o Sistema
- Abra o navegador em: `http://localhost:3000`
- **Login**: `admin`
- **Senha**: `admin123`

## ✅ Verificação

Se tudo estiver funcionando, você verá:
- Página inicial com logo das Indústrias Wayne
- Login funcionando com as credenciais padrão
- Dashboard com gráficos e métricas
- Gestão de recursos com dados de exemplo

## 🔧 Problemas Comuns

### Erro "Cannot find module"
```bash
npm install
```

### Erro de porta em uso
```bash
# Mude a porta no arquivo .env
PORT=3001
```

### Banco de dados não inicializa
```bash
mkdir -p database
node server-simple.js
```

## 📞 Precisa de Ajuda?

Consulte o arquivo `README.md` para documentação completa ou verifique os logs no terminal onde o servidor está rodando.

