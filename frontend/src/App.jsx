import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import Login from './components/Login';
import Register from './components/Register';
import ToDoList from './components/ToDoList';
import TodoDetail from './components/TodoDetail';
import VerifyOtp from './components/VerifyOtp';
import ForgotPassword from './components/ForgotPassword';
import Dashboard from './components/Dashboard';
import AdminDashboard from './components/AdminDashboard';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';

function App() {
    return (
        <ThemeProvider>
            <BrowserRouter>
                <Routes>
                    {/* Routes publiques */}
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/verify-otp" element={<VerifyOtp />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />

                    {/* Routes protégées — utilisateur */}
                    <Route path="/todos" element={
                        <PrivateRoute>
                            <Navbar />
                            <ToDoList />
                        </PrivateRoute>
                    } />

                    <Route path="/dashboard" element={
                        <PrivateRoute>
                            <Navbar />
                            <Dashboard />
                        </PrivateRoute>
                    } />

                    {/* Page de détail / édition d'une tâche */}
                    <Route path="/todos/:id" element={
                        <PrivateRoute>
                            <Navbar />
                            <TodoDetail />
                        </PrivateRoute>
                    } />

                    {/* Route protégée — administrateur uniquement */}
                    <Route path="/admin" element={
                        <PrivateRoute adminOnly>
                            <Navbar />
                            <AdminDashboard />
                        </PrivateRoute>
                    } />

                    {/* Redirect par défaut */}
                    <Route path="/" element={<Navigate to="/todos" replace />} />
                </Routes>
            </BrowserRouter>
        </ThemeProvider>
    );
}

export default App;
