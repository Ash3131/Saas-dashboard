import { useState } from 'react';

function UserForm() {

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    function handleSubmit(event)
    {
        event.preventDefault();
        console.log({ name, email, password });
    }

    return (
        <div>

            <form onSubmit={handleSubmit}>

                <input
                type="text"
                required
                placeholder="Enter your name.."
                value={name}
                onChange={(event) => setName(event.target.value)
                }
                />
                <input
                    type="text"
                    required
                    placeholder="Enter email.."
                    value={email}
                    onChange={(event) => setEmail(event.target.value)
                    }
                />
                <input
                    type="text"
                    required
                    placeholder="Enter password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)
                    }
                />

                <button type="submit" className="btn-primary">Save</button>

            </form>
        </div>
    );
}

export default UserForm;