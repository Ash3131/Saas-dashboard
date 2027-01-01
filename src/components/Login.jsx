import { useState } from 'react';
import { Link } from 'react-router-dom';
import apiFetch from '../api';

function Login(props) {

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errors, setErrors] = useState({});

    function handleSubmit(event)
    {
        event.preventDefault();
        setErrors({});

        apiFetch('/login', { method: 'POST', body: { email, password } })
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
        <div className='login-page'>
            <div className='login-brand'>SaaS Core</div>

            <form className='form-class login-card' onSubmit={handleSubmit}>

                <h2>Welcome <span className='accent'>back</span></h2>
                <p className='login-subtitle'>Sign in to your dashboard</p>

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

                    <Link className='auth-link' to='/forgot-password'>Forgot password?</Link>

                </div>

            </form>
        </div>
    );
}

export default Login;