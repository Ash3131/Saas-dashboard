import { useState } from 'react';
import { NavLink } from 'react-router-dom';

function Sidebar(props) {

    const [isOpen, setIsOpen] = useState(true);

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
                                    <li key={item.to}>
                                        <NavLink to={item.to}>{item.label}</NavLink>
                                    </li>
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
