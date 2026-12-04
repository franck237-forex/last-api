import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import API from '../services/api';

// Couleurs & labels par niveau de difficulté
const PRIORITY_META = {
    low:    { label: 'Faible',  color: '#22c55e', bg: '#dcfce7' },
    medium: { label: 'Moyen',   color: '#f59e0b', bg: '#fef3c7' },
    high:   { label: 'Élevé',   color: '#ef4444', bg: '#fee2e2' },
};

function formatDate(dateStr) {
    try {
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return '—';
        return d.toLocaleDateString('fr-FR') + ' ' +
               d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    } catch { return '—'; }
}

/**
 * Page de détail / édition d'une tâche
 * - Affiche les informations de la tâche
 * - Permet de modifier titre + description (+ priorité, échéance)
 * - Bouton « Enregistrer » INACTIF au départ, devient ACTIVÉ dès qu'on
 *   modifye le titre ou la description
 */
function TodoDetail() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [todo, setTodo] = useState(null);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState('medium');
    const [dueDate, setDueDate] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Charge la tâche au montage
    useEffect(() => {
        const fetchTodo = async () => {
            try {
                setLoading(true);
                const res = await API.get(`/todos/${id}`);
                const t = res.data.todo;
                setTodo(t);
                setTitle(t.title);
                setDescription(t.description || '');
                setPriority(t.priority || 'medium');
                setDueDate(t.dueDate ? t.dueDate.slice(0, 10) : '');
            } catch (err) {
                setError(err.response?.data?.message || 'Erreur de chargement');
            } finally {
                setLoading(false);
            }
        };
        fetchTodo();
    }, [id]);

    // ⭐ Détecte si titre OU description ont été modifiés
    const isModified = useMemo(() => {
        if (!todo) return false;
        return (
            title !== todo.title ||
            description !== (todo.description || '')
        );
    }, [title, description, todo]);

    // ⭐ Le bouton « Enregistrer » est inactif tant qu'aucune modif
    const canSave = isModified && title.trim().length > 0 && !saving;

    const handleSave = async () => {
        if (!canSave) return;
        setSaving(true);
        setError('');
        setSuccess('');
        try {
            const res = await API.put(`/todos/${id}`, {
                title,
                description,
                priority,
                dueDate: dueDate || undefined,
            });
            setTodo(res.data.todo);
            setTitle(res.data.todo.title);
            setDescription(res.data.todo.description || '');
            setPriority(res.data.todo.priority);
            setDueDate(res.data.todo.dueDate ? res.data.todo.dueDate.slice(0, 10) : '');
            setSuccess('Modifications enregistrées');
            setTimeout(() => setSuccess(''), 2500);
        } catch (err) {
            setError(err.response?.data?.message || "Erreur d'enregistrement");
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="dashboard-loading">Chargement de la tâche...</div>;

    if (error && !todo) {
        return (
            <div className="todo-container">
                <div className="alert alert-error">{error}</div>
                <Link to="/todos" className="btn-refresh">← Retour aux tâches</Link>
            </div>
        );
    }

    const meta = PRIORITY_META[todo.priority] || PRIORITY_META.medium;

    return (
        <div className="todo-container todo-detail">
            {/* En-tête */}
            <div className="detail-header">
                <button onClick={() => navigate('/todos')} className="btn-refresh">
                    ← Retour
                </button>
                <span className={"todo-priority-badge"} style={{ background: meta.bg, color: meta.color }}>
                    <span className="priority-dot" style={{ background: meta.color }} />
                    {meta.label}
                </span>
            </div>

            {error && <div className="alert alert-error">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}

            {/* Carte de la tâche */}
            <div className="detail-card">
                <div className="detail-meta-row">
                    <span className="detail-label">Statut</span>
                    <span className={"detail-status " + (todo.completed ? 'done' : 'pending')}>
                        {todo.completed ? 'Terminé' : 'En cours'}
                    </span>
                </div>
                <div className="detail-meta-row">
                    <span className="detail-label">Créé le</span>
                    <span className="detail-value">{formatDate(todo.createdAt)}</span>
                </div>
                <div className="detail-meta-row">
                    <span className="detail-label">Échéance</span>
                    <span className="detail-value">{dueDate ? formatDate(dueDate) : '—'}</span>
                </div>
            </div>

            {/* Formulaire d'édition */}
            <div className="detail-form">
                <div className="detail-field">
                    <label htmlFor="title">Titre de la tâche</label>
                    <input
                        id="title"
                        type="text"
                        className="detail-input"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Nom de la tâche"
                    />
                </div>

                <div className="detail-field">
                    <label htmlFor="description">Description</label>
                    <textarea
                        id="description"
                        className="detail-textarea"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Description de la tâche..."
                        rows={5}
                    />
                </div>

                <div className="detail-field-row">
                    <div className="detail-field">
                        <label htmlFor="priority">Difficulté</label>
                        <select
                            id="priority"
                            className="detail-input"
                            value={priority}
                            onChange={(e) => setPriority(e.target.value)}
                        >
                            <option value="low">Faible</option>
                            <option value="medium">Moyen</option>
                            <option value="high">Élevé</option>
                        </select>
                    </div>

                    <div className="detail-field">
                        <label htmlFor="dueDate">Échéance</label>
                        <input
                            id="dueDate"
                            type="date"
                            className="detail-input todo-due-input"
                            value={dueDate}
                            onChange={(e) => setDueDate(e.target.value)}
                        />
                    </div>
                </div>

                {/* ⭐ Bouton Enregistrer : inactif → actif au premier changement */}
                <div className="detail-actions">
                    <button
                        onClick={handleSave}
                        className={"detail-save " + (canSave ? 'active' : '')}
                        disabled={!canSave}
                    >
                        {saving ? 'Enregistrement...' : '💾 Enregistrer'}
                    </button>
                    {isModified && !saving && (
                        <button
                            onClick={() => {
                                setTitle(todo.title);
                                setDescription(todo.description || '');
                            }}
                            className="btn-refresh"
                        >
                            Annuler
                        </button>
                    )}
                </div>

                {!isModified && (
                    <p className="detail-hint">
                        Modifiez le titre ou la description pour activer le bouton « Enregistrer ».
                    </p>
                )}
            </div>
        </div>
    );
}

export default TodoDetail;
