import { useState, useEffect } from 'react';

function Sidebar(props) {

    const [isOpen, setIsOpen] = useState(true);

    useEffect(() => {
    }, []);

    return (
        <aside>

            <button onClick={() => setIsOpen(!isOpen)}>
                {isOpen ? 'Close' : 'Open'}
            </button>

            {isOpen && (
                <div>

                    <h2>{props.title}</h2>

                    <input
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
                                <li key={item}>{item}</li>
                            ))}
                        </ul>
                    </nav>

                </div>
            )}

        </aside>
    );
}

export default Sidebar;