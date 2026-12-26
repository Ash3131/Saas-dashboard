import { useState, useEffect } from 'react';
import apiFetch from '../api';

function UserForm(props) {

    const [name, setName] = useState(props.user ? props.user.name : '');
    const [email, setEmail] = useState(props.user ? props.user.email : '');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState(props.user?.roles?.[0] || 'user');
    const [companyId, setCompanyId] = useState(props.user?.company_id ? String(props.user.company_id) : '');
    const [companies, setCompanies] = useState([]);
    const [companiesLoading, setCompaniesLoading] = useState(props.showCompanyField);
    const [companiesError, setCompaniesError] = useState(null);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (!props.showCompanyField) {
            return;
        }

        const controller = new AbortController();

        apiFetch('/companies', { signal: controller.signal })
        .then(data => {
            setCompanies(data.data);
        })
        .catch(error => {
            if (error.name === 'AbortError') {
                return;
            }
            setCompaniesError(error.message);
        })
        .finally(() => {
            if (!controller.signal.aborted) {
                setCompaniesLoading(false);
            }
        });

        return () => controller.abort();
    }, [props.showCompanyField]);

    function handleSubmit(event)
    {
        event.preventDefault();
        setErrors({});

        const isEditing = props.user !== null;

        const method = isEditing ? 'PUT' : 'POST';

        const body = { name, email };
        if (password) {
            body.password = password;
        }
        if (props.showRoleField) {
            body.role = role;
        }
        if (props.showCompanyField && companyId) {
            body.company_id = Number(companyId);
        }

        apiFetch(isEditing ? `/users/${props.user.id}` : '/users/store', { method, body })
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
            <form className='form-class' onSubmit={handleSubmit}>

                <div className='form-group'>
                    <div className='user-form-input-group'>
                        <input
                            className='form-input'
                            name='name'
                            type="text"
                            required
                            placeholder="Enter your name.."
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                        />
                        {errors.name && <p style={{ color: 'red' }}>{errors.name[0]}</p>}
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
                            required={!props.user}
                            placeholder={props.user ? 'Leave empty to keep current password' : 'Enter password'}
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                        />
                        {errors.password && <p style={{ color: 'red' }}>{errors.password[0]}</p>}
                        {props.showRoleField && (
                            <select
                                className='form-input'
                                name='role'
                                aria-label='Role'
                                value={role}
                                onChange={(event) => setRole(event.target.value)}
                            >
                                <option value='user'>User</option>
                                <option value='admin'>Admin</option>
                            </select>
                        )}
                        {props.showRoleField && errors.role && <p style={{ color: 'red' }}>{errors.role[0]}</p>}
                        {props.showCompanyField && (
                            <select
                                className='form-input'
                                name='company_id'
                                aria-label='Company'
                                required
                                value={companyId}
                                onChange={(event) => setCompanyId(event.target.value)}
                                disabled={companiesLoading}
                            >
                                <option value=''>
                                    {companiesLoading ? 'Loading companies...' : 'Select company'}
                                </option>
                                {companies.map(company => (
                                    <option key={company.id} value={company.id}>{company.name}</option>
                                ))}
                            </select>
                        )}
                        {props.showCompanyField && companiesError && <p style={{ color: 'red' }}>{companiesError}</p>}
                        {props.showCompanyField && errors.company_id && <p style={{ color: 'red' }}>{errors.company_id[0]}</p>}

                    </div>

                    <div className='user-form-button-group'>
                        <button type="submit" className="btn-success">{props.user ? 'Update' : 'Save'}</button>
                        {errors.general && <p style={{ color: 'red' }}>{errors.general[0]}</p>}

                        <button type="button" className='btn-danger' onClick={props.onCancel}>Cancel</button>
                    </div>

                </div>

            </form>
    );
}

export default UserForm;