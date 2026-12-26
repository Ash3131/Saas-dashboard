import Sidebar from './Sidebar';
import Header from './Header';
import { Outlet, useLocation } from 'react-router-dom';

const PAGE_TITLES = {
    '/dashboard': 'Dashboard',
    '/users': 'Users',
    '/activity-logs': 'Activity Logs',
    '/companies': 'Companies',
    '/subscriptions': 'Subscriptions',
    '/cache-metrics': 'Cache Metrics',
    '/settings': 'Settings',
};

function Layout(props) {
    const location = useLocation();

    return (
        <div className="layout">
            <Sidebar
                title="SaaS Core"
                items={props.items}
                search={props.search}
                setSearch={props.setSearch}
            />

            <div className="content">
                <Header
                    title={PAGE_TITLES[location.pathname] || ''}
                    user={props.user}
                    onLogout={props.onLogout}
                />

                <main>
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

export default Layout;
