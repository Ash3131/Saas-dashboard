import { useState, useEffect } from 'react';
import UserForm from '../components/UserForm';
import apiFetch from '../api';
import { can, canAssignRoles, formatRole, hasRole } from '../utils/permissions';

function Users(props) {

    const [users, setUsers] = useState([]);
    const [editingUser, setEditingUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [meta, setMeta] = useState(null);
    const [sortBy, setSortBy] = useState('id');
    const [sortOrder, setSortOrder] = useState('desc');
    const [refreshKey, setRefreshKey] = useState(0);
    const [deleteError, setDeleteError] = useState(null);
    const [formDisplay, setFormDisplay] = useState(false);
    const [roleFilter, setRoleFilter] = useState('');

    const canCreate = can(props.user, 'create_users');
    const canUpdate = can(props.user, 'update_users');
    const canDelete = can(props.user, 'delete_users');
    const canManageRoles = canAssignRoles(props.user);
    const isSuperAdmin = hasRole(props.user, 'super_admin');
    const roleFilterOptions = isSuperAdmin ? ['super_admin', 'admin', 'user'] : ['admin', 'user'];
    const isEditingSelf = editingUser !== null && editingUser.id === props.user?.id;
    const isEditingSuperAdmin = (editingUser?.roles || []).includes('super_admin');
    const showRoleField = canManageRoles && !isEditingSelf && !isEditingSuperAdmin;
    const showCompanyField = isSuperAdmin && !isEditingSelf && !isEditingSuperAdmin;

    function handleRoleFilterChange(event) {
        setRoleFilter(event.target.value);
        props.setPage(1);
    }

    function handleSort(column) {
        if (column === sortBy) {
            // SAME column clicked → just flip the order
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            // NEW column clicked → switch to it, start A→Z
            setSortBy(column);
            setSortOrder('asc');
        }

        props.setPage(1);   // new sort → back to page 1
    }

    function handleDelete(id) 
    {
        setDeleteError(null);

        if (!window.confirm('Delete this user?')) {
            return;
        }

        apiFetch(`/users/${id}`, { method: 'DELETE' })
        .then(() => {
            setRefreshKey(refreshKey + 1);
            if (users.length === 1 && props.page > 1) {
                props.setPage(props.page - 1);   // if page empty -> go back one
            }
            if (editingUser && editingUser.id === id) {
                setEditingUser(null);
                setFormDisplay(false);
            }
        })
        .catch(error => {
            setDeleteError(error.message);
        });
    }

    useEffect(() => {

        // Cancel button for this search's request
        const controller = new AbortController();

        const timer = setTimeout(() => {
            setError(null);
            setLoading(true);

            const params = new URLSearchParams({ search: props.search, page: props.page, sort_by: sortBy, sort_order: sortOrder });
            if (roleFilter) {
                params.set('role', roleFilter);
            }

                apiFetch(`/users?${params}`, { signal: controller.signal })
                .then(data => {
                    setUsers(data.data);
                    setMeta(data.meta);
                })
                .catch(error => {
                    if (error.name === 'AbortError') {
                        return;
                    }
                    setError(error);
                })
                .finally(() => {
                    if (!controller.signal.aborted) {
                        setLoading(false);
                    }
                });

        }, 500);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };

    }, [props.search, props.page, sortBy, sortOrder, roleFilter, refreshKey]);

    return (
        <div>

            <div className='users-table-header'>
                <h2>Total Users <span className='accent'>({meta?.total})</span></h2>

                <div className='users-header-actions'>
                    {canManageRoles && (
                        <label className='users-role-filter'>
                            <span>Role</span>
                            <select
                                className='form-input'
                                value={roleFilter}
                                onChange={handleRoleFilterChange}
                                aria-label='Filter by role'
                            >
                                <option value=''>All roles</option>
                                {roleFilterOptions.map(role => (
                                    <option key={role} value={role}>{formatRole(role)}</option>
                                ))}
                            </select>
                        </label>
                    )}
                    {canCreate && !formDisplay && <button className='btn-primary' onClick={() => setFormDisplay(true)}> Add user </button>}
                </div>
            </div>
            
            {formDisplay && <UserForm user={editingUser} key={editingUser ? editingUser.id : 'new'} showRoleField={showRoleField} showCompanyField={showCompanyField} onSuccess={() => {setRefreshKey(refreshKey + 1); setEditingUser(null); setFormDisplay(false);}} onCancel={() => {setEditingUser(null); setFormDisplay(false);}}/>}
            
            {deleteError && <p style={{ color: 'red' }}>{deleteError}</p>}
            {loading && users.length === 0 ? (
                <p>Loading...</p>
            ) : error ? (
                <p style={{ color: 'red' }}>Error in loading data : {error.message}</p>
            ) : users.length > 0 ? (
                <div>
                    {(props.search.length || roleFilter) && (
                        <div>
                            <p>
                                {meta?.total} result{meta?.total === 1 ? '' : 's'} found
                                {props.search.length ? ` for : ${props.search}` : ''}
                                {roleFilter ? `${props.search.length ? ' with' : ' for'} role : ${formatRole(roleFilter)}` : ''}
                            </p>
                            <hr/>
                        </div>
                    )}
                    <div className='users-table-wrap'>
                    <table className={loading ? 'table loading' : 'table'}>

                      <thead>
                        <tr>
                          <th onClick={() => handleSort('id')}>ID{sortBy === 'id' && (sortOrder === 'asc' ? ' ▲' : ' ▼')}</th>
                          <th onClick={() => handleSort('name')}>Name{sortBy === 'name' && (sortOrder === 'asc' ? ' ▲' : ' ▼')}</th>
                          <th onClick={() => handleSort('email')}>Email{sortBy === 'email' && (sortOrder === 'asc' ? ' ▲' : ' ▼')}</th>
                          <th className='users-th-plain'>Role</th>
                          <th>Actions</th>
                        </tr>
                      </thead>

                      <tbody>
                        {users.map((user) => {
                            // Backend lets users update their own record even without update_users.
                            const canEditThisUser = canUpdate || user.id === props.user?.id;

                            return (
                                <tr key={user.id}>
                                  <td>{user.id}</td>
                                  <td>{user.name}</td>
                                  <td>{user.email}</td>
                                  <td>
                                    <div className='role-list'>
                                      {(user.roles || []).length > 0
                                        ? user.roles.map(role => (
                                            <span key={role} className={`role-badge role-badge-${role}`}>
                                              {formatRole(role)}
                                            </span>
                                          ))
                                        : <span className='role-badge role-badge-none'>No role</span>}
                                    </div>
                                  </td>
                                  <td>
                                    {canEditThisUser && <button className='btn-secondary' onClick={() => {setEditingUser(user); setFormDisplay(true);}}>Edit</button>}
                                    {canDelete && <button className='btn-danger' onClick={() => handleDelete(user.id)}>Delete</button>}
                                  </td>
                                </tr>
                            );
                        })}
                      </tbody>

                    </table>
                    </div>
                    <div className='pagination'>
                        <button className='btn-primary' disabled={loading || props.page === 1} onClick={() => props.setPage(props.page - 1)}>
                            Previous
                        </button>
                        
                        <span>Page {props.page} of {meta?.last_page}</span>
                        
                        <button className='btn-primary' disabled={loading || props.page === meta?.last_page} onClick={() => props.setPage(props.page + 1)}>
                            Next
                        </button>
                    </div>
                </div>
            ) : (
                <p>No users found!</p>
            )}
        </div>
    );
}

export default Users;