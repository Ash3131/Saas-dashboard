import { useState } from 'react';
import Sidebar from './components/Sidebar';
import Users from './pages/Users';
import Dashboard from './pages/Dashboard';
import Header from './components/Header';
import Login from './components/Login';
import apiFetch from './api';
import {Routes, Route, Navigate} from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

function App() {

    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user')));

    const navigationItems = [
        'Dashboard',
        'Users',
        'Companies',
        'Subscriptions',
        'Cache Metrics',
        'Settings'
    ];
    
    function handleSearch(value) {
        setSearch(value);
        setPage(1);       // new search → back to page 1
    }
    
    function handleLogout() {
        apiFetch('/logout', { method: 'POST' })
        .catch(() => {})
        .finally(() => {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            setToken(null);
            setUser(null);
            setSearch('');
            setPage(1);
        });
    }

    return (
        <Routes>
            <Route
                path="/login"
                element={
                    token ? (
                        <Navigate to="/Users" replace />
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

            <Route element={<ProtectedRoute token={token} />}>
                <Route
                    path="/"
                    element={
                        <Layout
                            headerTitle="Users"
                            items={navigationItems}
                            search={search}
                            setSearch={handleSearch}
                            user={user}
                            onLogout={handleLogout}
                        />
                    }
                >
                    <Route index element={<Navigate to="/Dashboard" replace />} />
                    <Route
                        path="Dashboard"
                        element={<Dashboard/>}
                    />
                    <Route
                        path="Users"
                        element={<Users search={search} page={page} setPage={setPage} />}
                    />
                </Route>
            </Route>
        </Routes>
    );
}

export default App;