import { useState } from 'react';
import Sidebar from './components/Sidebar';
import Users from './pages/Users';
import Header from './components/Header';
import Login from './components/Login';

function App() {

    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [user, setUser] = useState(localStorage.getItem('token') ? JSON.parse(localStorage.getItem('user')) : null);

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
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setToken(null);
        setUser(null);
    }

    if (!token) {
        return (
            <Login
                onLogin={(newToken, newUser) => {
                    setToken(newToken);
                    setUser(newUser);
                }}
            />
        );
    }

    return (

        
        <div className="layout">

            <Sidebar
                        title="SaaS Core"
                        items={navigationItems}
                        search={search}
                        setSearch={handleSearch}
                    />

            <div className="content">

                <Header title="Users" user={user} handleLogout={handleLogout}/>

                <main>
                    <Users search={search} page={page} setPage={setPage}/>
                </main>

            </div>

        </div>

    );
}

export default App;