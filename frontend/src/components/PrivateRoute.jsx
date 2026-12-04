import { Navigate } from 'react-router-dom';

function PrivateRoute({ children, adminOnly = false }) {
    const token = localStorage.getItem('token');

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    // Vérifie le rôle admin si demandé
    if (adminOnly) {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        if (user.role !== 'admin') {
            return <Navigate to="/todos" replace />;
        }
    }

    return children;
}

export default PrivateRoute;
