import { useState, useEffect } from 'react';
import API from '../services/api';

function AdminDashboard() {
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [todos, setTodos] = useState([]);
    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');
    const [selectedUser, setSelectedUser] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const fetchData = async () => {
        try {
            setLoading(true);
            setError('');
            const [statsRes, usersRes, todosRes] = await Promise.all([
                API.get('/admin/stats'),
                API.get('/admin/users'),
                API.get('/admin/todos'),
            ]);
            setStats(statsRes.data.stats);
            setUsers(usersRes.data.users);
            setTodos(todosRes.data.todos);
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur de chargement');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const filteredUsers = users.filter((u) => {
        const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) ||
                            u.email.toLowerCase().includes(search.toLowerCase());
        const matchRole = roleFilter === 'all' || u.role === roleFilter;
        return matchSearch && matchRole;
    });

    const viewUser = async (user) => {
        try {
            const res = await API.get(`/admin/users/${user.id}`);
            setSelectedUser(res.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur');
        }
    };

    const changeRole = async (user, newRole) => {
        try {
            await API.put(`/admin/users/${user.id}/role`, { role: newRole });
            fetchData();
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur de mise à jour');
        }
    };

    const toggleVerify = async (user) => {
        try {
            await API.put(`/admin/users/${user.id}/verify`, {});
            fetchData();
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur');
        }
    };

    const deleteUser = async (user) => {
        if (!confirm('Supprimer cet utilisateur ?')) return;
        try {
            await API.delete(`/admin/users/${user.id}`);
            fetchData();
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur');
        }
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '—';
        const d = new Date(dateStr);
        return d.toLocaleDateString('fr-FR') + ' ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    };

    if (loading) return <div className="dashboard-loading">Chargement...</div>;

    return (
        <div className="admin-dashboard">
            <div className="admin-header">
                <h1>🛡️ Dashboard Admin</h1>
                <button onClick={fetchData} className="btn-refresh">🔄 Actualiser</button>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            {stats && (
                <div className="stats-grid">
                    <div className="stat-card stat-users">
                        <span className="stat-icon">👥</span>
                        <div>
                            <div className="stat-value">{stats.users}</div>
                            <div className="stat-label">Utilisateurs</div>
                        </div>
                    </div>
                    <div className="stat-card stat-admins">
                        <span className="stat-icon">🛡️</span>
                        <div>
                            <div className="stat-value">{stats.admins}</div>
                            <div className="stat-label">Admins</div>
                        </div>
                    </div>
                    <div className="stat-card stat-todos">
                        <span className="stat-icon">📝</span>
                        <div>
                            <div className="stat-value">{stats.todos}</div>
                            <div className="stat-label">Todos</div>
                        </div>
                    </div>
                    <div className="stat-card stat-done">
                        <span className="stat-icon">✅</span>
                        <div>
                            <div className="stat-value">{stats.doneTodos}</div>
                            <div className="stat-label">Terminés</div>
                        </div>
                    </div>
                    <div className="stat-card stat-pending">
                        <span className="stat-icon">⏳</span>
                        <div>
                            <div className="stat-value">{stats.pendingTodos}</div>
                            <div className="stat-label">En attente</div>
                        </div>
                    </div>
                    <div className="stat-card stat-active">
                        <span className="stat-icon">🟢</span>
                        <div>
                            <div className="stat-value">{stats.activeUsers}</div>
                            <div className="stat-label">Actifs (7j)</div>
                        </div>
                    </div>
                </div>
            )}

            <div className="admin-section">
                <h2>👤 Utilisateurs</h2>
                <div className="admin-toolbar">
                    <input
                        type="text"
                        className="admin-search"
                        placeholder="Rechercher nom/email..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    <select
                        className="admin-select"
                        value={roleFilter}
                        onChange={(e) => setRoleFilter(e.target.value)}
                    >
                        <option value="all">Tous les rôles</option>
                        <option value="user">Utilisateurs</option>
                        <option value="admin">Admins</option>
                    </select>
                </div>

                <div className="admin-table-wrap">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Nom</th>
                                <th>Email</th>
                                <th>Rôle</th>
                                <th>Vérifié</th>
                                <th>Créé</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredUsers.length === 0 ? (
                                <tr><td colSpan="6" className="empty">Aucun utilisateur</td></tr>
                            ) : filteredUsers.map((u) => (
                                <tr key={u.id}>
                                    <td className="cell-name">{u.name}</td>
                                    <td>{u.email}</td>
                                    <td>
                                        <span className={"badge " + (u.role === 'admin' ? 'badge-admin' : 'badge-user')}>
                                            {u.role}
                                        </span>
                                    </td>
                                    <td>
                                        <span className={"badge " + (u.verified ? 'badge-verified' : 'badge-unverified')}>
                                            {u.verified ? 'Vérifié' : 'Non vérifié'}
                                        </span>
                                    </td>
                                    <td className="cell-date">{formatDate(u.createdAt)}</td>
                                    <td>
                                        <div className="cell-actions">
                                            <button className="btn-sm" onClick={() => viewUser(u)} title="Détail">👁️</button>
                                            <button className="btn-sm" onClick={() => changeRole(u, u.role === 'admin' ? 'user' : 'admin')} title="Changer rôle">🔄</button>
                                            <button className="btn-sm" onClick={() => toggleVerify(u)} title="Vérifier">✅</button>
                                            <button className="btn-sm btn-danger" onClick={() => deleteUser(u)} title="Supprimer">🗑️</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="admin-section">
                <h2>📝 Todos (tous)</h2>
                <div className="admin-table-wrap">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Titulaire</th>
                                <th>Tâche</th>
                                <th>Priorité</th>
                                <th>Statut</th>
                                <th>Créé</th>
                            </tr>
                        </thead>
                        <tbody>
                            {todos.length === 0 ? (
                                <tr><td colSpan="5" className="empty">Aucune tâche</td></tr>
                            ) : todos.slice(0, 50).map((t) => (
                                <tr key={t.id}>
                                    <td className="cell-name">{t.user?.name || '—'}</td>
                                    <td>{t.title}</td>
                                    <td>
                                        <span className={"badge badge-" + t.priority}>{t.priority}</span>
                                    </td>
                                    <td>
                                        <span className={"badge " + (t.completed ? 'badge-verified' : 'badge-unverified')}>
                                            {t.completed ? 'Terminé' : 'En attente'}
                                        </span>
                                    </td>
                                    <td className="cell-date">{formatDate(t.createdAt)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {selectedUser && (
                <div className="modal-backdrop" onClick={() => setSelectedUser(null)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Détail : {selectedUser.user.name}</h3>
                            <button className="btn-close" onClick={() => setSelectedUser(null)}>×</button>
                        </div>
                        <div className="modal-body">
                            <div className="detail-grid">
                                <div>
                                    <span>Email</span>
                                    <strong>{selectedUser.user.email}</strong>
                                </div>
                                <div>
                                    <span>Rôle</span>
                                    <strong>{selectedUser.user.role}</strong>
                                </div>
                                <div>
                                    <span>Vérifié</span>
                                    <strong>{selectedUser.user.verified ? 'Oui' : 'Non'}</strong>
                                </div>
                                <div>
                                    <span>Membre depuis</span>
                                    <strong>{formatDate(selectedUser.user.createdAt)}</strong>
                                </div>
                            </div>
                            <h4>Tâches ({selectedUser.todos.length})</h4>
                            <ul className="detail-todos">
                                {selectedUser.todos.length === 0 ? (
                                    <li>Aucune tâche</li>
                                ) : selectedUser.todos.map((t) => (
                                    <li key={t.id} className={t.completed ? 'done' : ''}>
                                        <span className={"badge badge-" + t.priority}>{t.priority}</span>
                                        {t.title}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AdminDashboard;
