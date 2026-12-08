import { useState, useEffect } from 'react';

function Users(props) {

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {

        // Cancel button for this search's request
        const controller = new AbortController();

        const timer = setTimeout(() => {
            setError(null);
            setLoading(true);

            const params = new URLSearchParams({ search: props.search });

            fetch(`http://saas-core.test/api/users?${params}`, {
                headers: { Authorization: 'Bearer 1|6u0xrlDV8qkTv0Uu8S2bwjJuaVdfCKwZerPdBnWQ2c889cb5' },
                signal: controller.signal
            })
                .then(response => {
                    if (!response.ok) {
                        throw new Error(`Something went wrong (error ${response.status}), please try again`);
                    }
                    return response.json();
                })
                .then(data => setUsers(data.data))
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

    }, [props.search]);

    return (
        <div>
            <h2>Total Users ({users.length})</h2>
            {loading ? (
                <p>Loading...</p>
            ) : error ? (
                <p style={{ color: 'red' }}>Error in loading data : {error.message}</p>
            ) : users.length > 0 ? (
                <div>
                    {props.search.length ? <div><p>{`${users.length} results found for : ${props.search}`}</p><hr/></div> : null}
                    <table className='table'>

                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Name</th>
                          <th>Email</th>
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
                </div>
            ) : (
                <p>No users found!</p>
            )}
        </div>
    );
}

export default Users;