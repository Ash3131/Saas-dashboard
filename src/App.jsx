import { useState } from 'react';
import Sidebar from './components/Sidebar';
import Users from './pages/Users';

function App() {

    const [search, setSearch] = useState('');

    const navigationItems = [
        'Dashboard',
        'Users',
        'Companies',
        'Subscriptions',
        'Cache Metrics',
        'Settings'
    ];

    return (
        <div>
            <Sidebar
                title="SaaS Core"
                items={navigationItems}
                search={search}
                setSearch={setSearch}
            />

            <Users search={search} />

            <main>
                <h1>SaaS Dashboard</h1>
                <p>Welcome to our application.</p>
            </main>
        </div>
    );
}

export default App;