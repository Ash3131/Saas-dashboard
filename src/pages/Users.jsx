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
        
            const params = new URLSearchParams({
                search: props.search
            });
        
            fetch(`http://saas-core.test/api/users?${params}`, {
                headers: {
                    Authorization: 'Bearer 1|6u0xrlDV8qkTv0Uu8S2bwjJuaVdfCKwZerPdBnWQ2c889cb5'
                },
                signal: controller.signal
            })
                .then(response => response.json())
                .then(data => {
                    setUsers(data.data);
                })
                .catch(error => {
                    // We cancelled this request on purpose, so it's not a real error
                    if (error.name === 'AbortError') {
                        return;
                    }
                    setError(error);
                })
                .finally(() => {
                    // If cancelled, a newer request is coming, so keep showing "Loading..."
                    if (!controller.signal.aborted) {
                        setLoading(false);
                    }
                });

        }, 500);

        return () => {
            clearTimeout(timer);   // stops a request that hasn't started yet
            controller.abort();    // cancels a request that's already on its way
        };
    
    }, [props.search]);

    return (
        <div>
            <h1>Total Users ({users.length})</h1>
            <hr />
            {loading ? (
                <p>Loading...</p>
            ) : error ? (
                <p style={{ color: 'red' }}>Error in loading data : {error.message}</p>
            ) : users.length > 0 ? (
                <div>
                    {props.search.length ? <div><p>{`${users.length} results found for : ${props.search}`}</p><hr/></div> : null}
                    {users.map((user) => (
                        <div key={user.id}>
                            <p>
                                Name : {user.name} <br />
                                Email : {user.email}
                            </p>
                            <hr />
                        </div>
                    ))}
                </div>
            ) : (
                <p>No users found!</p>
            )}
        </div>
    );
}

export default Users;