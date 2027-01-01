import { useState } from 'react';
import { Link } from 'react-router-dom';
import apiFetch from '../api';

function ForgotPassword() {

    const [email, setEmail] = useState('');
    const [errors, setErrors] = useState({});
    const [message, setMessage] = useState(null);
    const [sending, setSending] = useState(false);

    function handleSubmit(event) {
        event.preventDefault();
        setErrors({});
        setMessage(null);

        if (!/^\S+@\S+\.\S+$/.test(email)) {
            setErrors({ email: ['Enter a valid email address'] });
            return;
        }

        setSending(true);

        apiFetch('/forgot-password', { method: 'POST', body: { email } })
        .then(data => {
            // The API gives the same answer whether or not the email exists
            setMessage(data.message);
        })
        .catch(error => {
            setErrors(error.errors || { general: [error.message] });
        })
        .finally(() => setSending(false));
    }

    return (
        <div className='login-page'>
            <div className='login-brand'>SaaS Core</div>

            <form className='form-class login-card' onSubmit={handleSubmit} noValidate>

                <h2>Forgot <span className='accent'>password?</span></h2>
                <p className='login-subtitle'>Enter your email and we will send you a reset link.</p>

                <div className='form-group'>
                    <div className='user-form-input-group'>
                        <input
                            className='form-input'
                            name='email'
                            type='email'
                            placeholder='Enter email..'
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                        />
                        {errors.email && <p style={{ color: 'red' }}>{errors.email[0]}</p>}
                    </div>

                    <div className='user-form-button-group'>
                        <button type='submit' className='btn-success' disabled={sending}>
                            {sending ? 'Sending...' : 'Send reset link'}
                        </button>
                        {errors.general && <p style={{ color: 'red' }}>{errors.general[0]}</p>}
                    </div>

                    {message && <p className='auth-message'>{message}</p>}

                    <Link className='auth-link' to='/login'>Back to login</Link>
                </div>

            </form>
        </div>
    );
}

export default ForgotPassword;
