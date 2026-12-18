import { useState } from 'react';
import Sidebar from './components/Sidebar';
import Users from './pages/Users';
import Header from './components/Header';
import Login from './components/Login';

function App() {

    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [token, setToken] = useState(localStorage.getItem('token'));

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

    if (!token) {
        return <Login onLogin={(newToken) => setToken(newToken)} />;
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

                <Header title="Users" />

                <main>
                    <Users search={search} page={page} setPage={setPage}/>
                </main>

            </div>

        </div>

    );
}

export default App;