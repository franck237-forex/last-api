const mongoose = require('mongoose');

const todoSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Le titre est obligatoire'],
        trim: true,
        maxlength: [200, 'Le titre ne doit pas dépasser 200 caractères'],
    },
    description: {
        type: String,
        trim: true,
        maxlength: [500, 'La description ne doit pas dépasser 500 caractères'],
    },
    completed: {
        type: Boolean,
        default: false,
    },
    priority: {
        type: String,
        enum: ['low', 'medium', 'high'],
        default: 'medium',
    },
    dueDate: {
        type: Date,
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true,
    },
}, {
    timestamps: true,
});

// Index pour les recherches optimisées
todoSchema.index({ user: 1, completed: 1 });

// Convertit _id en id et supprime _id et __v
todoSchema.toJSON = function () {
    const obj = this.toObject();
    obj.id = obj._id;
    delete obj._id;
    delete obj.__v;
    return obj;
};

module.exports = mongoose.model('Todo', todoSchema);
