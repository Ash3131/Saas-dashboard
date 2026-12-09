import { useState } from 'react';

function UserForm(props) {

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    function handleSubmit(event)
    {
        event.preventDefault();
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
            if (!response.ok) {
                throw new Error(`Something went wrong (error ${response.status}), please try again`);
            }
            return response.json();
        })
        .then(data => {
            props.onSuccess();
            setName('');
            setEmail(''); 
            setPassword('');
        })
        .catch(error => {
            console.log(error.message);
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
                <input
                    type="email"
                    required
                    placeholder="Enter email.."
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                />
                <input
                    type="password"
                    required
                    placeholder="Enter password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                />

                <button type="submit" className="btn-primary">Save</button>

            </form>
        </div>
    );
}

export default UserForm;