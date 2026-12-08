import { useState } from 'react';
import Sidebar from './components/Sidebar';
import Users from './pages/Users';
import Header from './components/Header';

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

        
        <div className="layout">

            <Sidebar
                        title="SaaS Core"
                        items={navigationItems}
                        search={search}
                        setSearch={setSearch}
                    />

            <div className="content">

                <Header title="Users" />

                <main>
                    <Users search={search} />
                </main>

            </div>
            
        </div>

    );
}

export default App;