const API_URL = import.meta.env.VITE_API_URL;

function apiFetch(path, options = {}) {
    const token = localStorage.getItem('token');

    const headers = {
        Accept: 'application/json',
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    if (options.body) {
        headers['Content-Type'] = 'application/json';
    }

    return fetch(API_URL + path, {
        ...options,
        headers,
        body: options.body ? JSON.stringify(options.body) : undefined,
    })
    .then(response => {
        return response.json()
            .catch(error => {
                if (error.name === 'AbortError') throw error;
                return {};
            })
            .then(data => {
                if (!response.ok) {
                    if (response.status === 401 && token) {
                        localStorage.removeItem('token');
                        localStorage.removeItem('user');
                        window.dispatchEvent(new Event('unauthorized'));
                    }
                    throw {
                        ...data,
                        status: response.status,
                        message: data.message || 'Request failed',
                    };
                }
                return data;
            });
    });
}

export default apiFetch;