import { useState, useEffect } from 'react';
import UserForm from '../components/UserForm';

function Users(props) {

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [meta, setMeta] = useState(null);
    const [sortBy, setSortBy] = useState('id');
    const [sortOrder, setSortOrder] = useState('desc');
    const [refreshKey, setRefreshKey] = useState(0);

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

    useEffect(() => {

        // Cancel button for this search's request
        const controller = new AbortController();

        const timer = setTimeout(() => {
            setError(null);
            setLoading(true);

            const params = new URLSearchParams({ search: props.search, page: props.page, sort_by: sortBy, sort_order: sortOrder });

            fetch(`http://saas-core.test/api/users?${params}`, {
                headers: { Authorization: 'Bearer 2|qhezcUzKN7aIY2yckAFaq4JogpwUrY7JiiOm1Gxt4a6e8416' },
                signal: controller.signal
            })
                .then(response => {
                    if (!response.ok) {
                        throw new Error(`Something went wrong (error ${response.status}), please try again`);
                    }
                    return response.json();
                })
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

    }, [props.search, props.page, sortBy, sortOrder, refreshKey]);

    return (
        <div>
            <UserForm onSuccess={() => setRefreshKey(refreshKey + 1)}/>
            <h2>Total Users ({meta?.total})</h2>
            {loading && users.length === 0 ? (
                <p>Loading...</p>
            ) : error ? (
                <p style={{ color: 'red' }}>Error in loading data : {error.message}</p>
            ) : users.length > 0 ? (
                <div>
                    {props.search.length ? <div><p>{`${meta?.total} results found for : ${props.search}`}</p><hr/></div> : null}
                    <table className={loading ? 'table loading' : 'table'}>

                      <thead>
                        <tr>
                          <th onClick={() => handleSort('id')}>ID{sortBy === 'id' && (sortOrder === 'asc' ? ' ▲' : ' ▼')}</th>
                          <th onClick={() => handleSort('name')}>Name{sortBy === 'name' && (sortOrder === 'asc' ? ' ▲' : ' ▼')}</th>
                          <th onClick={() => handleSort('email')}>Email{sortBy === 'email' && (sortOrder === 'asc' ? ' ▲' : ' ▼')}</th>
                        </tr>
                      </thead>

                      <tbody>
                        {users.map((user) => (
                            <tr key={user.id}>
                              <td>{user.id}</td>
                              <td>{user.name}</td>
                              <td>{user.email}</td>
                            </tr>
                        ))}
                      </tbody>

                    </table>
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