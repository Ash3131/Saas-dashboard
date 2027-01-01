import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import apiFetch from '../api';

function ResetPassword() {

    // The email link looks like /reset-password?token=...&email=...
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');
    const email = searchParams.get('email');

    const [password, setPassword] = useState('');
    const [confirmation, setConfirmation] = useState('');
    const [errors, setErrors] = useState({});
    const [done, setDone] = useState(false);
    const [saving, setSaving] = useState(false);

    function handleSubmit(event) {
        event.preventDefault();
        setErrors({});

        if (password.length < 6) {
            setErrors({ password: ['Password must be at least 6 characters'] });
            return;
        }

        if (password !== confirmation) {
            setErrors({ password_confirmation: ['Passwords do not match'] });
            return;
        }

        setSaving(true);

        apiFetch('/reset-password', {
            method: 'POST',
            body: { token, email, password, password_confirmation: confirmation },
        })
        .then(() => setDone(true))
        .catch(error => {
            setErrors(error.errors || { general: [error.message] });
        })
        .finally(() => setSaving(false));
    }

    if (!token || !email) {
        return (
            <div className='login-page'>
                <div className='login-brand'>SaaS Core</div>
                <div className='form-class login-card'>
                    <h2>Invalid <span className='accent'>link</span></h2>
                    <p className='login-subtitle'>This reset link is incomplete. Please request a new one.</p>
                    <Link className='auth-link' to='/forgot-password'>Request a new link</Link>
                </div>
            </div>
        );
    }

    if (done) {
        return (
            <div className='login-page'>
                <div className='login-brand'>SaaS Core</div>
                <div className='form-class login-card'>
                    <h2>Password <span className='accent'>updated</span></h2>
                    <p className='login-subtitle'>You can now log in with your new password.</p>
                    <Link className='btn-success auth-button' to='/login'>Go to login</Link>
                </div>
            </div>
        );
    }

    return (
        <div className='login-page'>
            <div className='login-brand'>SaaS Core</div>

            <form className='form-class login-card' onSubmit={handleSubmit} noValidate>

                <h2>Reset <span className='accent'>password</span></h2>
                <p className='login-subtitle'>Choose a new password for {email}</p>

                <div className='form-group'>
                    <div className='user-form-input-group'>
                        <input
                            className='form-input'
                            name='password'
                            type='password'
                            placeholder='New password'
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                        />
                        {errors.password && <p style={{ color: 'red' }}>{errors.password[0]}</p>}
                        <input
                            className='form-input'
                            name='password_confirmation'
                            type='password'
                            placeholder='Confirm new password'
                            value={confirmation}
                            onChange={(event) => setConfirmation(event.target.value)}
                        />
                        {errors.password_confirmation && <p style={{ color: 'red' }}>{errors.password_confirmation[0]}</p>}
                    </div>

                    <div className='user-form-button-group'>
                        <button type='submit' className='btn-success' disabled={saving}>
                            {saving ? 'Saving...' : 'Reset password'}
                        </button>
                        {errors.general && <p style={{ color: 'red' }}>{errors.general[0]}</p>}
                    </div>

                    <Link className='auth-link' to='/login'>Back to login</Link>
                </div>

            </form>
        </div>
    );
}

export default ResetPassword;
