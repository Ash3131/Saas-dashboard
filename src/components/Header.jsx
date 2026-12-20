function Header(props) {

    return (

                <header className="header">
                    <h1>{props.title}</h1>
                    
                    <div>
                        <span className="header-username">{props.user?.name}</span>
                        <button onClick={props.onLogout} className="btn-danger">Logout</button>
                    </div>
                </header>

    );
}

export default Header;