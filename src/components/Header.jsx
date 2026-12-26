import { formatRole } from '../utils/permissions';

function Header(props) {

    const roleLabel = (props.user?.roles || [])
        .map(formatRole)
        .join(', ');

    return (

                <header className="header">
                    <h1>{props.title}</h1>

                    <div>
                        {roleLabel && <span className="header-role">{roleLabel}</span>}
                        <span className="header-username">{props.user?.name}</span>
                        <button onClick={props.onLogout} className="btn-danger">Logout</button>
                    </div>
                </header>

    );
}

export default Header;
