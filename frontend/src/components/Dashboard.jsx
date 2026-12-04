import { useState, useEffect, useMemo } from 'react';
import API from '../services/api';
import { useTheme } from '../context/ThemeContext';

function Dashboard() {
    const { settings } = useTheme();
    const [todos, setTodos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchTodos = async () => {
        try {
            setLoading(true);
            const res = await API.get('/todos');
            setTodos(res.data.todos);
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur de chargement');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTodos();
    }, []);

    // Stats calculées dynamiquement
    const stats = useMemo(() => {
        const total = todos.length;
        const done = todos.filter(t => t.completed).length;
        const pending = total - done;
        const byPriority = { low: 0, medium: 0, high: 0 };
        todos.forEach(t => { if (byPriority[t.priority] !== undefined) byPriority[t.priority]++; });

        const withDue = todos.filter(t => t.dueDate && !t.completed);
        const overdue = withDue.filter(t => new Date(t.dueDate) < new Date()).length;
        const completionRate = total > 0 ? Math.round((done / total) * 100) : 0;

        return { total, done, pending, byPriority, overdue, completionRate, withDue: withDue.length };
    }, [todos]);

    // Données pour le bar chart
    const chartData = [
        { label: 'Faible', value: stats.byPriority.low, color: '#22c55e' },
        { label: 'Moyen', value: stats.byPriority.medium, color: '#f59e0b' },
        { label: 'Élevé', value: stats.byPriority.high, color: '#ef4444' },
    ];
    const chartMax = Math.max(1, ...chartData.map(d => d.value));

    if (loading) return <div className="dashboard-loading">Chargement du tableau de bord...</div>;

    if (!settings.showStats) {
        return (
            <div className="dashboard-empty">
                <p>Tableau de bord masqué dans les préférences.</p>
            </div>
        );
    }

    return (
        <div className="dashboard">
            <div className="dashboard-header">
                <h2>📊 Tableau de bord</h2>
                <button onClick={fetchTodos} className="btn-refresh">🔄 Actualiser</button>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            {/* Grille de stats */}
            <div className="dash-stats-grid">
                <div className="dash-stat-card dash-stat-total">
                    <div className="dash-stat-icon">📝</div>
                    <div>
                        <div className="dash-stat-value">{stats.total}</div>
                        <div className="dash-stat-label">Tâches totales</div>
                    </div>
                </div>
                <div className="dash-stat-card dash-stat-done">
                    <div className="dash-stat-icon">✅</div>
                    <div>
                        <div className="dash-stat-value">{stats.done}</div>
                        <div className="dash-stat-label">Terminées</div>
                    </div>
                </div>
                <div className="dash-stat-card dash-stat-pending">
                    <div className="dash-stat-icon">⏳</div>
                    <div>
                        <div className="dash-stat-value">{stats.pending}</div>
                        <div className="dash-stat-label">En attente</div>
                    </div>
                </div>
                <div className="dash-stat-card dash-stat-overdue">
                    <div className="dash-stat-icon">⏰</div>
                    <div>
                        <div className="dash-stat-value">{stats.overdue}</div>
                        <div className="dash-stat-label">En retard</div>
                    </div>
                </div>
            </div>

            {/* Taux de complétion + graphique */}
            <div className="dash-charts-grid">
                <div className="dash-card">
                    <h3>📈 Taux de complétion</h3>
                    <div className="progress-ring-wrap">
                        <div
                            className="progress-ring"
                            style={{
                                background: `conic-gradient(var(--accent) ${stats.completionRate * 3.6}deg, rgba(255,255,255,0.08) 0deg)`,
                            }}
                        >
                            <div className="progress-ring-inner">
                                <span className="progress-ring-value">{stats.completionRate}%</span>
                                <span className="progress-ring-sub">{stats.done}/{stats.total}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="dash-card">
                    <h3>📊 Par priorité</h3>
                    <div className="bar-chart">
                        {chartData.map((d) => (
                            <div key={d.label} className="bar-row">
                                <span className="bar-label">{d.label}</span>
                                <div className="bar-track">
                                    <div
                                        className="bar-fill"
                                        style={{
                                            background: d.color,
                                            width: (d.value / chartMax) * 100 + '%',
                                        }}
                                    />
                                </div>
                                <span className="bar-value">{d.value}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Résumé échéances */}
            <div className="dash-card">
                <h3>📅 Tâches avec échéance</h3>
                <div className="dash-summary">
                    <div className="dash-summary-item">
                        <span className="dash-summary-num">{stats.withDue}</span>
                        <span className="dash-summary-label">Avec échéance</span>
                    </div>
                    <div className="dash-summary-item">
                        <span className="dash-summary-num">{stats.overdue}</span>
                        <span className="dash-summary-label">En retard</span>
                    </div>
                    <div className="dash-summary-item">
                        <span className="dash-summary-num">{stats.pending}</span>
                        <span className="dash-summary-label">À faire</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
