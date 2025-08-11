const express = require('express');
const router = express.Router();
const ResourceController = require('../controllers/resourceController');
const { authenticateToken, authorizeRole, logActivity } = require('../middleware/auth');

// Listar recursos (todos os usuários autenticados)
router.get('/', 
    authenticateToken, 
    logActivity('view_resources'),
    ResourceController.getResources
);

// Buscar recurso por ID
router.get('/:id', 
    authenticateToken, 
    logActivity('view_resource_details'),
    ResourceController.getResourceById
);

// Criar novo recurso (gerentes e admins)
router.post('/', 
    authenticateToken, 
    authorizeRole(['gerente', 'admin']), 
    logActivity('create_resource'),
    ResourceController.createResource
);

// Atualizar recurso (gerentes e admins)
router.put('/:id', 
    authenticateToken, 
    authorizeRole(['gerente', 'admin']), 
    logActivity('update_resource'),
    ResourceController.updateResource
);

// Deletar recurso (apenas admins)
router.delete('/:id', 
    authenticateToken, 
    authorizeRole(['admin']), 
    logActivity('delete_resource'),
    ResourceController.deleteResource
);

// Estatísticas dos recursos
router.get('/stats/overview', 
    authenticateToken, 
    logActivity('view_resource_stats'),
    ResourceController.getResourceStats
);

module.exports = router;

