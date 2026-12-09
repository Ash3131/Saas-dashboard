import { useState } from 'react';

function UserForm(props) {

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errors, setErrors] = useState({});

    function handleSubmit(event)
    {
        event.preventDefault();
        setErrors({});

        fetch('http://saas-core.test/api/users/store', {
        method: 'POST',
        headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                Authorization: 'Bearer 2|qhezcUzKN7aIY2yckAFaq4JogpwUrY7JiiOm1Gxt4a6e8416'
            },
            body: JSON.stringify({ name, email, password })
        })
        .then(response => {
            return response.json().then(data => {
                if (!response.ok) {
                    throw data;
                }
                return data;
            });
        })
        .then(() => {
            props.onSuccess();
            setName('');
            setEmail(''); 
            setPassword('');
        })
        .catch(error => {
            setErrors(error.errors || { general: [error.message] });
        });
    }

    return (
        <div>

            <form onSubmit={handleSubmit}>

                <input
                type="text"
                required
                placeholder="Enter your name.."
                value={name}
                onChange={(event) => setName(event.target.value)}
                />
                {errors.name && <p style={{ color: 'red' }}>{errors.name[0]}</p>}
                <input
                    type="email"
                    required
                    placeholder="Enter email.."
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                />
                {errors.email && <p style={{ color: 'red' }}>{errors.email[0]}</p>}
                <input
                    type="password"
                    required
                    placeholder="Enter password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                />
                {errors.password && <p style={{ color: 'red' }}>{errors.password[0]}</p>}

                <button type="submit" className="btn-primary">Save</button>
                {errors.general && <p style={{ color: 'red' }}>{errors.general[0]}</p>}

            </form>
        </div>
    );
}

export default UserForm;