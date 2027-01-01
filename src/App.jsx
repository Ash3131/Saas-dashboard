import { useState, useEffect } from 'react';
import Users from './pages/Users';
import Dashboard from './pages/Dashboard';
import ActivityLogs from './pages/ActivityLogs';
import Companies from './pages/Companies';
import Subscriptions from './pages/Subscriptions';
import CacheMetrics from './pages/CacheMetrics';
import Settings from './pages/Settings';
import Login from './components/Login';
import ForgotPassword from './components/ForgotPassword';
import ResetPassword from './components/ResetPassword';
import apiFetch from './api';
import { can } from './utils/permissions';
import {Routes, Route, Navigate} from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

function App() {

    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user')));

    const navigationItems = [
        { label: 'Dashboard', to: '/dashboard' },
        { label: 'Users', to: '/users', permission: 'view_users' },
        { label: 'Activity Logs', to: '/activity-logs', permission: 'view_activity_logs' },
        { label: 'Companies', to: '/companies' },
        { label: 'Subscriptions', to: '/subscriptions' },
        { label: 'Cache Metrics', to: '/cache-metrics' },
        { label: 'Settings', to: '/settings' }
    ].filter(item => !item.permission || can(user, item.permission));
    
    function handleSearch(value) {
        setSearch(value);
        setPage(1);       // new search → back to page 1
    }

    function clearState() {
        setToken(null);
        setUser(null);
        setSearch('');
        setPage(1);
    }
    
    function handleLogout() {
        apiFetch('/logout', { method: 'POST' })
        .catch(() => {})
        .finally(() => {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            clearState();
        });
    }

    useEffect(() => {
        function handleUnauthorized() {
            clearState();
        }

        window.addEventListener('unauthorized', handleUnauthorized);
        return () => window.removeEventListener('unauthorized', handleUnauthorized);
    }, []);

    // Refresh the user on load so roles/permissions stay up to date
    // (and old localStorage entries gain permissions after this feature was added).
    useEffect(() => {
        if (!token) return;

        let ignore = false;

        apiFetch('/profile')
            .then(data => {
                if (ignore) return;
                setUser(data.data);
                localStorage.setItem('user', JSON.stringify(data.data));
            })
            .catch(() => {});

        return () => {
            ignore = true;
        };
    }, [token]);

    return (
        <Routes>
            <Route
                path="/login"
                element={
                    token ? (
                        <Navigate to="/dashboard" replace />
                    ) : (
                        <Login
                            onLogin={(newToken, newUser) => {
                                setToken(newToken);
                                setUser(newUser);
                            }}
                        />
                    )
                }
            />

            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            <Route element={<ProtectedRoute token={token} />}>
                <Route
                    path="/"
                    element={
                        <Layout
                            items={navigationItems}
                            search={search}
                            setSearch={handleSearch}
                            user={user}
                            onLogout={handleLogout}
                        />
                    }
                >
                    <Route index element={<Navigate to="/dashboard" replace />} />
                    <Route path="dashboard" element={<Dashboard user={user} />} />
                    <Route
                        path="users"
                        element={
                            can(user, 'view_users')
                                ? <Users search={search} page={page} setPage={setPage} user={user} />
                                : <Navigate to="/dashboard" replace />
                        }
                    />
                    <Route
                        path="activity-logs"
                        element={
                            can(user, 'view_activity_logs')
                                ? <ActivityLogs />
                                : <Navigate to="/dashboard" replace />
                        }
                    />
                    <Route path="companies" element={<Companies />} />
                    <Route path="subscriptions" element={<Subscriptions />} />
                    <Route path="cache-metrics" element={<CacheMetrics />} />
                    <Route path="settings" element={<Settings />} />
                </Route>
            </Route>
        </Routes>
    );
}

export default App;