// Gerenciamento de autenticação
class AuthManager {
    constructor() {
        this.baseURL = window.location.origin;
        this.token = localStorage.getItem('wayne_token');
        this.user = JSON.parse(localStorage.getItem('wayne_user') || 'null');
    }

    // Fazer login
    async login(username, password) {
        try {
            const response = await fetch(`${this.baseURL}/api/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, password })
            });

            const data = await response.json();

            if (data.success) {
                this.token = data.token;
                this.user = data.user;
                
                localStorage.setItem('wayne_token', this.token);
                localStorage.setItem('wayne_user', JSON.stringify(this.user));
                
                return { success: true, user: this.user };
            } else {
                return { success: false, message: data.message };
            }
        } catch (error) {
            console.error('Erro no login:', error);
            return { success: false, message: 'Erro de conexão' };
        }
    }

    // Fazer logout
    logout() {
        this.token = null;
        this.user = null;
        localStorage.removeItem('wayne_token');
        localStorage.removeItem('wayne_user');
        window.location.href = '/login';
    }

    // Verificar se está autenticado
    isAuthenticated() {
        return this.token && this.user;
    }

    // Verificar permissão por role
    hasRole(roles) {
        if (!this.user) return false;
        if (typeof roles === 'string') roles = [roles];
        return roles.includes(this.user.role);
    }

    // Obter headers para requisições autenticadas
    getAuthHeaders() {
        return {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.token}`
        };
    }

    // Verificar token no servidor
    async verifyToken() {
        if (!this.token) return false;

        try {
            const response = await fetch(`${this.baseURL}/api/auth/verify`, {
                headers: this.getAuthHeaders()
            });

            const data = await response.json();
            
            if (!data.success) {
                this.logout();
                return false;
            }

            return true;
        } catch (error) {
            console.error('Erro ao verificar token:', error);
            this.logout();
            return false;
        }
    }

    // Proteger página (redirecionar se não autenticado)
    async protectPage(requiredRoles = null) {
        if (!this.isAuthenticated()) {
            window.location.href = '/login';
            return false;
        }

        const isValid = await this.verifyToken();
        if (!isValid) {
            return false;
        }

        if (requiredRoles && !this.hasRole(requiredRoles)) {
            this.showAlert('Acesso negado. Permissões insuficientes.', 'danger');
            return false;
        }

        return true;
    }

    // Mostrar alerta
    showAlert(message, type = 'info') {
        const alertContainer = document.getElementById('alert-container');
        if (!alertContainer) return;

        const alertDiv = document.createElement('div');
        alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
        alertDiv.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;

        alertContainer.appendChild(alertDiv);

        // Remover alerta após 5 segundos
        setTimeout(() => {
            if (alertDiv.parentNode) {
                alertDiv.remove();
            }
        }, 5000);
    }

    // Atualizar informações do usuário na interface
    updateUserInfo() {
        const userNameElement = document.getElementById('user-name');
        const userRoleElement = document.getElementById('user-role');
        const userEmailElement = document.getElementById('user-email');

        if (this.user) {
            if (userNameElement) userNameElement.textContent = this.user.username;
            if (userRoleElement) userRoleElement.textContent = this.getRoleDisplayName(this.user.role);
            if (userEmailElement) userEmailElement.textContent = this.user.email;
        }
    }

    // Obter nome de exibição do role
    getRoleDisplayName(role) {
        const roleNames = {
            'admin': 'Administrador',
            'gerente': 'Gerente',
            'funcionario': 'Funcionário'
        };
        return roleNames[role] || role;
    }

    // Configurar menu baseado no role
    setupRoleBasedMenu() {
        const adminOnlyElements = document.querySelectorAll('.admin-only');
        const managerOnlyElements = document.querySelectorAll('.manager-only');

        if (!this.hasRole(['admin'])) {
            adminOnlyElements.forEach(el => el.style.display = 'none');
        }

        if (!this.hasRole(['admin', 'gerente'])) {
            managerOnlyElements.forEach(el => el.style.display = 'none');
        }
    }
}

// Instância global do gerenciador de autenticação
const auth = new AuthManager();

// Utilitários para requisições autenticadas
class APIClient {
    constructor() {
        this.baseURL = window.location.origin;
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseURL}/api${endpoint}`;
        const config = {
            headers: auth.getAuthHeaders(),
            ...options
        };

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (response.status === 401) {
                auth.logout();
                return null;
            }

            return data;
        } catch (error) {
            console.error('Erro na requisição:', error);
            auth.showAlert('Erro de conexão com o servidor', 'danger');
            return null;
        }
    }

    async get(endpoint) {
        return this.request(endpoint);
    }

    async post(endpoint, body) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(body)
        });
    }

    async put(endpoint, body) {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(body)
        });
    }

    async delete(endpoint) {
        return this.request(endpoint, {
            method: 'DELETE'
        });
    }
}

// Instância global do cliente API
const api = new APIClient();

// Utilitários de formatação
const formatters = {
    date: (dateString) => {
        if (!dateString) return '-';
        return new Date(dateString).toLocaleString('pt-BR');
    },

    status: (status) => {
        const statusMap = {
            'ativo': { text: 'Ativo', class: 'badge-status-ativo' },
            'manutencao': { text: 'Manutenção', class: 'badge-status-manutencao' },
            'inativo': { text: 'Inativo', class: 'badge-status-inativo' }
        };
        
        const statusInfo = statusMap[status] || { text: status, class: 'badge-secondary' };
        return `<span class="badge ${statusInfo.class}">${statusInfo.text}</span>`;
    },

    type: (type) => {
        const typeMap = {
            'equipamento': 'Equipamento',
            'veiculo': 'Veículo',
            'dispositivo_seguranca': 'Dispositivo de Segurança'
        };
        return typeMap[type] || type;
    },

    role: (role) => {
        const roleMap = {
            'admin': 'Administrador',
            'gerente': 'Gerente',
            'funcionario': 'Funcionário'
        };
        return roleMap[role] || role;
    }
};

// Utilitários de loading
const loading = {
    show: (element) => {
        if (typeof element === 'string') {
            element = document.getElementById(element);
        }
        if (element) {
            element.innerHTML = '<div class="spinner-wayne"></div>';
        }
    },

    hide: (element) => {
        if (typeof element === 'string') {
            element = document.getElementById(element);
        }
        if (element) {
            element.innerHTML = '';
        }
    }
};

// Inicialização quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    // Configurar logout em todos os botões de logout
    const logoutButtons = document.querySelectorAll('.logout-btn');
    logoutButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            auth.logout();
        });
    });

    // Atualizar informações do usuário se estiver autenticado
    if (auth.isAuthenticated()) {
        auth.updateUserInfo();
        auth.setupRoleBasedMenu();
    }
});

