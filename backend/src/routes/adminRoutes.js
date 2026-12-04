const express = require('express');
const {
    getStats,
    getUsers,
    getUser,
    updateRole,
    verifyUser,
    deleteUser,
    getAllTodos,
} = require('../controllers/adminController');
const { protect, admin } = require('../middleware/auth');

const router = express.Router();

// Toutes les routes admin sont protégées + réservées aux admins
router.use(protect, admin);

router.get('/stats', getStats);
router.get('/users', getUsers);
router.get('/users/:id', getUser);
router.put('/users/:id/role', updateRole);
router.put('/users/:id/verify', verifyUser);
router.delete('/users/:id', deleteUser);
router.get('/todos', getAllTodos);

module.exports = router;
