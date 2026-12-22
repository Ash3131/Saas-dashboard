import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';

function Sidebar(props) {

    const [isOpen, setIsOpen] = useState(true);

    useEffect(() => {
    }, []);

    return (
        <aside>

            <div className='sidebar-content'>

                <div className='sidebar-title'>
                    <h2>{props.title}</h2>
                    <button onClick={() => setIsOpen(!isOpen)}>
                        {isOpen ? '↑' : '↓'}
                    </button>
                </div>

                {isOpen && (
                    <div className='sidebar-dropdown-items'>

                        <input
                            className='form-input'
                            type="text"
                            placeholder="Search..."
                            value={props.search}
                            onChange={(event) => {
                                props.setSearch(event.target.value);
                            }}
                        />

                        <nav>
                            <ul>
                                {props.items.map((item) => (
                                    <NavLink to={item}><li key={item}>{item}</li></NavLink>
                                ))}
                            </ul>
                        </nav>

                    </div>
                )}

            </div>

        </aside>
    );
}

export default Sidebar;