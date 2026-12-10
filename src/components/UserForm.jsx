import { useState, useEffect } from 'react';

function UserForm(props) {

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (props.user) {
            setName(props.user.name);
            setEmail(props.user.email);
            setPassword('');
        } else {
            setName('');
            setEmail('');
            setPassword('');
        }
    }, [props.user]);

    function handleSubmit(event)
    {
        event.preventDefault();
        setErrors({});

        const isEditing = props.user !== null;

        const url = isEditing ? `http://saas-core.test/api/users/${props.user.id}` : 'http://saas-core.test/api/users/store';

        const method = isEditing ? 'PUT' : 'POST';

        const body = { name, email };
        if (password) {
            body.password = password;
        }

        fetch(url, {
        method: method,
        headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                Authorization: 'Bearer 2|qhezcUzKN7aIY2yckAFaq4JogpwUrY7JiiOm1Gxt4a6e8416'
            },
            body: JSON.stringify(body)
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
                    required={!props.user}
                    placeholder={props.user ? 'Leave empty to keep current password' : 'Enter password'}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                />
                {errors.password && <p style={{ color: 'red' }}>{errors.password[0]}</p>}

                <button type="submit" className="btn-primary">{props.user ? 'Update' : 'Save'}</button>
                {errors.general && <p style={{ color: 'red' }}>{errors.general[0]}</p>}

                {props.user && (
                    <button type="button" className='btn-danger' onClick={props.onCancel}>Cancel</button>
                )}

            </form>
        </div>
    );
}

export default UserForm;