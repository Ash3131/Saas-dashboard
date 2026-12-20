import { useState } from 'react';

function Login(props) {

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errors, setErrors] = useState({});

    function handleSubmit(event)
    {
        event.preventDefault();
        setErrors({});

        fetch('http://saas-core.test/api/login', {
        method: 'POST',
        headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json'
            },
            body: JSON.stringify({ email, password})
        })
        .then(response => {
            return response.json().then(data => {
                if (!response.ok) {
                    throw data;
                }
                return data;
            });
        })
        .then(data => {
            localStorage.setItem('token', data.data.token);
            localStorage.setItem('user', JSON.stringify(data.data.user));
            props.onLogin(data.data.token, data.data.user);
            setEmail('');
            setPassword('');
        })
        .catch(error => {
            setErrors(error.errors || { general: [error.message] });
        });
    }

    return (
            <form className='form-class' onSubmit={handleSubmit}>

                <div className='form-group'>
                    <div className='user-form-input-group'>
                        <input
                            className='form-input'
                            name='email'
                            type="email"
                            required
                            placeholder="Enter email.."
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                        />
                        {errors.email && <p style={{ color: 'red' }}>{errors.email[0]}</p>}
                        <input 
                            className='form-input'
                            name='password'
                            type="password"
                            required
                            placeholder={'Enter password..'}
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                        />
                        {errors.password && <p style={{ color: 'red' }}>{errors.password[0]}</p>}

                    </div>

                    <div className='user-form-button-group'>
                        <button type="submit" className="btn-success">Login</button>
                        {errors.general && <p style={{ color: 'red' }}>{errors.general[0]}</p>}
                    </div>

                </div>

            </form>
    );
}

export default Login;