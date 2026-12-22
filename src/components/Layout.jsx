import Sidebar from './Sidebar';
import Header from './Header';
import { Outlet } from 'react-router-dom';

function Layout(props) {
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
                    title={props.headerTitle}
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