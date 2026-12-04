import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

// ---- Couleurs & labels par niveau de difficulté ----
const PRIORITY_META = {
    low:    { label: 'Faible',  color: '#22c55e', bg: '#dcfce7' },
    medium: { label: 'Moyen',   color: '#f59e0b', bg: '#fef3c7' },
    high:   { label: 'Élevé',   color: '#ef4444', bg: '#fee2e2' },
};

const PRIORITY_ORDER = { high: 3, medium: 2, low: 1 };

// ---- Message d'encouragement selon l'heure du jour ----
function getMotivation(name) {
    const h = new Date().getHours();
    if (h >= 5 && h < 12)
        return "Bonjour " + name + ", courage pour bien démarrer ta journée ! 💪";
    if (h >= 12 && h < 18)
        return "Bon après-midi " + name + ", courage et persévérance pour tes tâches ! 🚀";
    if (h >= 18 && h < 23)
        return "Bon soir " + name + ", courage pour boucler tes tâches du jour ! ⭐";
    return "Courage " + name + ", même tard, tu peux toujours y arriver ! 🌙";
}

// ---- Calcul de la durée / délai par rapport à la date d'échéance ----
function getDuration(dueDate, completed) {
    if (!dueDate) return null;
    const due = new Date(dueDate);
    const now = new Date();

    // Formatage court de la date d'échéance
    const shortDate = due.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });

    if (completed) {
        return { label: '📅 ' + shortDate, cls: 'dur-done', title: 'Échéance : ' + due.toLocaleString('fr-FR') };
    }

    // Met la date d'échéance à la fin du jour pour le calcul des jours restants
    const dueEnd = new Date(due);
    dueEnd.setHours(23, 59, 59, 999);
    const diffMs = dueEnd - now;
    const diffDays = Math.floor(diffMs / 86400000);
    const diffHours = Math.floor(diffMs / 3600000);

    if (diffMs < 0) {
        // Échéance dépassée
        if (diffDays <= 0) {
            return { label: '⏰ Dépassé de ' + Math.abs(diffHours) + 'h', cls: 'dur-overdue', title: 'Échéance dépassée : ' + due.toLocaleString('fr-FR') };
        }
        return { label: '⏰ Dépassé de ' + Math.abs(diffDays) + 'j', cls: 'dur-overdue', title: 'Échéance dépassée : ' + due.toLocaleString('fr-FR') };
    }

    // Échéance à venir
    if (diffDays >= 1) {
        return {
            label: '⏳ Reste ' + diffDays + 'j',
            cls: diffDays <= 2 ? 'dur-soon' : 'dur-pending',
            title: 'Échéance : ' + due.toLocaleString('fr-FR'),
        };
    }
    return {
        label: '⏳ Reste ' + diffHours + 'h',
        cls: 'dur-soon',
        title: 'Échéance : ' + due.toLocaleString('fr-FR'),
    };
}

function ToDoList() {
    const navigate = useNavigate();
    const [todos, setTodos] = useState([]);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    // Ne PAS relancer sur 'medium' après ajout : on garde le niveau choisi
    const [priority, setPriority] = useState('medium');
    const [dueDate, setDueDate] = useState('');

    // ⭐ Filtre personnalisé
    const [statusFilter, setStatusFilter] = useState('all');   // all | pending | done
    const [priorityFilter, setPriorityFilter] = useState('all'); // all | low | medium | high
    const [search, setSearch] = useState(''); // recherche libre par mot-clé
    const [sort, setSort] = useState('due'); // due | created | priority

    const [editId, setEditId] = useState(null);
    const [editTitle, setEditTitle] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [motivation, setMotivation] = useState(null);

    // Nom de l'utilisateur (stocké en localStorage)
    const user = useMemo(() => {
        try { return JSON.parse(localStorage.getItem('user') || '{}'); }
        catch { return {}; }
    }, []);
    const userName = user.name || 'toi';

    // Formatage de la date de création
    const formatDate = (dateStr) => {
        try {
            const date = new Date(dateStr);
            if (isNaN(date.getTime())) return '';
            const day = String(date.getDate()).padStart(2, '0');
            const months = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin',
                           'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
            const month = months[date.getMonth()];
            const year = date.getFullYear();
            const hours = String(date.getHours()).padStart(2, '0');
            const minutes = String(date.getMinutes()).padStart(2, '0');
            return "Créé le " + day + " " + month + " " + year + " à " + hours + ":" + minutes;
        } catch {
            return '';
        }
    };

    // Charge les todos au montage
    useEffect(() => {
        fetchTodos();
    }, []);

    // ⭐ Message d'encouragement : apparaît 10s, disparaît 10s après, relancé à chaque connexion
    useEffect(() => {
        let showTimer;
        let hideTimer;
        showTimer = setTimeout(() => {
            setMotivation(getMotivation(userName));
            hideTimer = setTimeout(() => { setMotivation(null); }, 10000);
        }, 10000);
        return () => { clearTimeout(showTimer); clearTimeout(hideTimer); };
    }, [userName]);

    const fetchTodos = async () => {
        try {
            const res = await API.get('/todos');
            setTodos(res.data.todos);
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur de chargement');
        }
    };

    const addTodo = async (e) => {
        e.preventDefault();
        if (!title.trim()) return;

        setLoading(true);
        setError('');
        try {
            const res = await API.post('/todos', {
                title,
                description,
                priority,
                dueDate: dueDate || undefined,
            });
            setTodos([res.data.todo, ...todos]);
            setTitle('');
            setDescription('');
            setDueDate('');
            // IMPORTANT : on ne remet PAS priority à 'medium'
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur');
        } finally {
            setLoading(false);
        }
    };

    const toggleCompleted = async (todo) => {
        try {
            const todoId = todo._id || todo.id;
            const res = await API.put(`/todos/${todoId}`, { completed: !todo.completed });
            setTodos(todos.map(t => (t._id || t.id) === todoId ? res.data.todo : t));
        } catch (err) {
            setError('Erreur de mise à jour');
        }
    };

    const startEdit = (todo) => {
        setEditId(todo._id || todo.id);
        setEditTitle(todo.title);
    };

    const saveEdit = async (todo) => {
        if (!editTitle.trim()) return;
        try {
            const todoId = todo._id || todo.id;
            const res = await API.put(`/todos/${todoId}`, { title: editTitle });
            setTodos(todos.map(t => (t._id || t.id) === todoId ? res.data.todo : t));
            setEditId(null);
            setEditTitle('');
        } catch (err) {
            setError('Erreur de modification');
        }
    };

    const deleteTodo = async (todo) => {
        try {
            const todoId = todo._id || todo.id;
            await API.delete(`/todos/${todoId}`);
            setTodos(todos.filter(t => (t._id || t.id) !== todoId));
        } catch (err) {
            setError('Erreur de suppression');
        }
    };

    // ⭐ Compteurs
    const counts = useMemo(() => {
        const c = {
            low: 0, medium: 0, high: 0,
            total: todos.length,
            done: todos.filter(t => t.completed).length,
            pending: todos.filter(t => !t.completed).length,
        };
        todos.forEach(t => { if (c[t.priority] !== undefined) c[t.priority]++; });
        return c;
    }, [todos]);

    // ⭐ Filtrage + tri combinés
    const filteredTodos = useMemo(() => {
        let list = todos.slice();

        // Filtre par statut
        if (statusFilter === 'done') list = list.filter(t => t.completed);
        else if (statusFilter === 'pending') list = list.filter(t => !t.completed);

        // Filtre par priorité
        if (priorityFilter !== 'all') list = list.filter(t => t.priority === priorityFilter);

        // Filtre par recherche libre (titre + description)
        const q = search.trim().toLowerCase();
        if (q) {
            list = list.filter(t =>
                (t.title || '').toLowerCase().includes(q) ||
                (t.description || '').toLowerCase().includes(q)
            );
        }

        // Tri
        list.sort((a, b) => {
            if (sort === 'priority') {
                return (PRIORITY_ORDER[b.priority] || 0) - (PRIORITY_ORDER[a.priority] || 0);
            }
            if (sort === 'due') {
                // Les tâches sans échéance vont en dernier
                const da = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
                const db = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
                return da - db;
            }
            // créé : plus récent premier
            return new Date(b.createdAt) - new Date(a.createdAt);
        });

        return list;
    }, [todos, statusFilter, priorityFilter, sort, search]);

    // Boutons de filtre
    const statusButtons = [
        { key: 'all', label: 'Toutes', count: counts.total },
        { key: 'pending', label: 'En cours', count: counts.pending },
        { key: 'done', label: 'Terminées', count: counts.done },
    ];

    const priorityButtons = [
        { key: 'all', label: 'Toutes', color: null },
        ...Object.entries(PRIORITY_META).map(([key, meta]) => ({ key, label: meta.label, color: meta.color })),
    ];

    return (
        <div className="todo-container">
            <h2>Mes Todos</h2>

            {motivation && (
                <div className="motivation-banner">
                    <span className="motivation-icon">💪</span>
                    <span className="motivation-text">{motivation}</span>
                </div>
            )}

            {error && <p className="error">{error}</p>}

            {/* Formulaire d'ajout */}
            <form onSubmit={addTodo} className="todo-form">
                <input
                    type="text"
                    placeholder="Nouvelle tâche..."
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                />
                <input
                    type="text"
                    placeholder="Description (optionnel)"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                />
                <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="todo-due-input"
                    title="Date d'échéance (pour calculer la durée)"
                />
                <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    title="Niveau de difficulté"
                >
                    <option value="low">Faible</option>
                    <option value="medium">Moyen</option>
                    <option value="high">Élevé</option>
                </select>
                <button type="submit" disabled={loading}>
                    {loading ? '...' : '➕ Ajouter'}
                </button>
            </form>

            {/* ⭐ Filtre personnalisé : recherche + statut + priorité + tri */}
            <div className="filter-bar">
                <div className="filter-search-block">
                    <span className="filter-search-icon">🔍</span>
                    <input
                        type="text"
                        className="filter-search"
                        placeholder="Rechercher une tâche..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    {search && (
                        <button className="filter-search-clear" onClick={() => setSearch('')} aria-label="Effacer">
                            ×
                        </button>
                    )}
                </div>

                <div className="filter-group">
                    <div className="filter-group-block">
                        <span className="filter-group-label">Statut</span>
                        <div className="filter-chips">
                            {statusButtons.map((btn) => (
                                <button
                                    key={btn.key}
                                    className={"filter-chip " + (statusFilter === btn.key ? "active" : "")}
                                    onClick={() => setStatusFilter(btn.key)}
                                >
                                    <span className="chip-label">{btn.label}</span>
                                    <span className="chip-count">{btn.count}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="filter-group-block">
                        <span className="filter-group-label">Difficulté</span>
                        <div className="filter-chips">
                            {priorityButtons.map((btn) => (
                                <button
                                    key={btn.key}
                                    className={
                                        "filter-chip " +
                                        (priorityFilter === btn.key ? "active" : "") +
                                        (btn.color ? " chip-" + btn.key : "")
                                    }
                                    onClick={() => setPriorityFilter(btn.key)}
                                >
                                    {btn.color && <span className="chip-dot" style={{ background: btn.color }} />}
                                    <span className="chip-label">{btn.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="filter-group-block filter-sort-block">
                        <span className="filter-group-label">Trier</span>
                        <select
                            className="filter-sort"
                            value={sort}
                            onChange={(e) => setSort(e.target.value)}
                        >
                            <option value="due">📅 Par échéance</option>
                            <option value="created">🕐 Du plus récent</option>
                            <option value="priority">🚦 Par priorité</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Statistiques */}
            {todos.length > 0 && (
                <p className="todo-stats">
                    {counts.done} terminée(s) / {counts.total} au total
                </p>
            )}

            {/* Liste des todos */}
            <ul className="todo-list">
                {filteredTodos.length === 0 ? (
                    <li className="todo-empty">
                        {todos.length === 0
                            ? 'Aucune tâche. Ajoute la première !'
                            : 'Aucune tâche correspondant aux filtres.'}
                    </li>
                ) : (
                    filteredTodos.map((todo) => {
                        const meta = PRIORITY_META[todo.priority] || PRIORITY_META.medium;
                        const dur = getDuration(todo.dueDate, todo.completed);
                        return (
                            <li
                                key={todo._id || todo.id}
                                className={"todo-item " + (todo.completed ? 'completed' : '')}
                                style={{ borderLeftColor: meta.color }}
                            >
                                {editId === (todo._id || todo.id) ? (
                                    <div className="todo-edit-row">
                                        <input
                                            type="text"
                                            value={editTitle}
                                            onChange={(e) => setEditTitle(e.target.value)}
                                            autoFocus
                                            onKeyDown={(e) => e.key === 'Enter' && saveEdit(todo)}
                                        />
                                        <button onClick={() => saveEdit(todo)}>✅</button>
                                        <button onClick={() => setEditId(null)}>❌</button>
                                    </div>
                                ) : (
                                    <div className="todo-row">
                                        <span
                                            className="todo-priority-badge"
                                            style={{ background: meta.bg, color: meta.color }}
                                        >
                                            <span className="priority-dot" style={{ background: meta.color }} />
                                            {meta.label}
                                        </span>

                                        <div className="todo-content">
                                            <span
                                                className="todo-title todo-title-link"
                                                onClick={() => navigate(`/todos/${todo._id || todo.id}`)}
                                                title="Clique pour éditer la tâche"
                                            >
                                                {todo.title}
                                            </span>

                                            {todo.description && (
                                                <p className="todo-desc">{todo.description}</p>
                                            )}

                                            <div className="todo-meta">
                                                {todo.createdAt && (
                                                    <span className="todo-date">📅 {formatDate(todo.createdAt)}</span>
                                                )}
                                                {dur && (
                                                    <span className={"todo-duration " + dur.cls} title={dur.title}>
                                                        {dur.label}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="todo-actions">
                                            <button onClick={() => toggleCompleted(todo)} className="todo-btn">
        {todo.completed ? '↩' : '✔'}
                                            </button>
                                            <button onClick={() => startEdit(todo)} className="todo-btn">✏️</button>
                                            <button onClick={() => deleteTodo(todo)} className="todo-btn">🗑️</button>
                                        </div>
                                    </div>
                                )}
                            </li>
                        );
                    })
                )}
            </ul>
        </div>
    );
}

export default ToDoList;
