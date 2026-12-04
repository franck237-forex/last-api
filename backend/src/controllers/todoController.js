const Todo = require('../models/Todo');

// === GET ALL TODOS ===
// GET /api/todos
const getTodos = async (req, res, next) => {
    try {
        const { completed, priority } = req.query;
        const filter = { user: req.user.id };

        if (completed === 'true') filter.completed = true;
        if (completed === 'false') filter.completed = false;
        if (priority) filter.priority = priority;

        const todos = await Todo.find(filter).sort({ createdAt: -1 });
        res.json({ todos: todos.map(t => t.toJSON()) });
    } catch (err) {
        next(err);
    }
};

// === GET ONE TODO ===
// GET /api/todos/:id
const getTodo = async (req, res, next) => {
    try {
        const todo = await Todo.findOne({ _id: req.params.id, user: req.user.id });
        if (!todo) {
            return res.status(404).json({ message: 'Todo introuvable' });
        }
        res.json({ todo: todo.toJSON() });
    } catch (err) {
        next(err);
    }
};

// === CREATE TODO ===
// POST /api/todos
const createTodo = async (req, res, next) => {
    try {
        const { title, description, priority, dueDate } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({ message: 'Le titre est obligatoire' });
        }

        const todo = new Todo({
            title: title.trim().substring(0, 200),
            description: description?.trim().substring(0, 500),
            priority: priority || 'medium',
            dueDate: dueDate ? new Date(dueDate) : undefined,
            user: req.user.id,
        });

        await todo.save();
        res.status(201).json({ todo: todo.toJSON(), message: 'Todo cree' });
    } catch (err) {
        next(err);
    }
};

// === UPDATE TODO ===
// PUT /api/todos/:id
const updateTodo = async (req, res, next) => {
    try {
        const { title, description, completed, priority, dueDate } = req.body;

        const todo = await Todo.findOne({ _id: req.params.id, user: req.user.id });
        if (!todo) {
            return res.status(404).json({ message: 'Todo introuvable' });
        }

        if (title !== undefined) todo.title = title.trim().substring(0, 200);
        if (description !== undefined) todo.description = description.trim().substring(0, 500);
        if (completed !== undefined) todo.completed = completed;
        if (priority !== undefined) todo.priority = priority;
        if (dueDate !== undefined) todo.dueDate = dueDate ? new Date(dueDate) : undefined;

        await todo.save();
        res.json({ todo: todo.toJSON(), message: 'Todo modifie' });
    } catch (err) {
        next(err);
    }
};

// === DELETE TODO ===
// DELETE /api/todos/:id
const deleteTodo = async (req, res, next) => {
    try {
        const todo = await Todo.findOneAndDelete({ _id: req.params.id, user: req.user.id });
        if (!todo) {
            return res.status(404).json({ message: 'Todo introuvable' });
        }
        res.json({ message: 'Todo supprime' });
    } catch (err) {
        next(err);
    }
};

module.exports = { getTodos, getTodo, createTodo, updateTodo, deleteTodo };
