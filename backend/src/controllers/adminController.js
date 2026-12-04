const User = require('../models/User');
const Todo = require('../models/Todo');

// === STATS GÉNÉRALES ===
// GET /api/admin/stats
const getStats = async (req, res, next) => {
    try {
        const users = await User.countDocuments();
        const admins = await User.countDocuments({ role: 'admin' });
        const todos = await Todo.countDocuments();
        const doneTodos = await Todo.countDocuments({ completed: true });
        const pendingTodos = todos - doneTodos;
        const activeUsers = await User.countDocuments({ createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } });

        res.json({
            stats: {
                users,
                admins,
                todos,
                doneTodos,
                pendingTodos,
                activeUsers,
            },
        });
    } catch (err) {
        next(err);
    }
};

// === LISTE DES UTILISATEURS ===
// GET /api/admin/users
const getUsers = async (req, res, next) => {
    try {
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        res.json({ users: users.map(u => u.toJSON()) });
    } catch (err) {
        next(err);
    }
};

// === DÉTAIL USER ===
// GET /api/admin/users/:id
const getUser = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'Utilisateur introuvable' });
        }
        const todos = await Todo.find({ user: user.id }).sort({ createdAt: -1 });
        res.json({
            user: user.toJSON(),
            todos: todos.map(t => t.toJSON()),
        });
    } catch (err) {
        next(err);
    }
};

// === MODIFIER LE RÔLE ===
// PUT /api/admin/users/:id/role
const updateRole = async (req, res, next) => {
    try {
        const { role } = req.body;
        if (!['user', 'admin'].includes(role)) {
            return res.status(400).json({ message: 'Rôle invalide' });
        }

        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ message: 'Utilisateur introuvable' });
        }

        user.role = role;
        await user.save();
        res.json({ user: user.toJSON(), message: 'Rôle mis à jour' });
    } catch (err) {
        next(err);
    }
};

// === VÉRIFIER / DÉVÉRIFIER ===
// PUT /api/admin/users/:id/verify
const verifyUser = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ message: 'Utilisateur introuvable' });
        }

        user.verified = !user.verified;
        await user.save();
        res.json({ user: user.toJSON(), message: user.verified ? 'Utilisateur vérifié' : 'Utilisateur dévérifié' });
    } catch (err) {
        next(err);
    }
};

// === SUPPRIMER USER ===
// DELETE /api/admin/users/:id
const deleteUser = async (req, res, next) => {
    try {
        // Ne pas supprimer le compte admin courant
        if (req.params.id === req.user.id) {
            return res.status(400).json({ message: 'Vous ne pouvez pas vous supprimer vous-même.' });
        }

        const user = await User.findByIdAndDelete(req.params.id);
        if (!user) {
            return res.status(404).json({ message: 'Utilisateur introuvable' });
        }

        // Supprime aussi ses todos
        await Todo.deleteMany({ user: req.params.id });

        res.json({ message: 'Utilisateur supprimé' });
    } catch (err) {
        next(err);
    }
};

// === TODOS DE L'ADMIN (tous) ===
// GET /api/admin/todos
const getAllTodos = async (req, res, next) => {
    try {
        const todos = await Todo.find().populate('user', 'name email').sort({ createdAt: -1 });
        res.json({ todos: todos.map(t => t.toJSON()) });
    } catch (err) {
        next(err);
    }
};

module.exports = { getStats, getUsers, getUser, updateRole, verifyUser, deleteUser, getAllTodos };
