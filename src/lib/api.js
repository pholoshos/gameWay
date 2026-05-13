const BASE_URL = 'http://localhost:3000/gameWay'; // Adjust port if necessary

async function request(path, method = 'GET', body = null) {
    const user = JSON.parse(localStorage.getItem('user'));
    const token = user?.token; // Assuming you have a token system

    const headers = {
        'Content-Type': 'application/json'
    };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const options = {
        method,
        headers
    };
    if (body) options.body = JSON.stringify(body);

    const response = await fetch(`${BASE_URL}${path}`, options);
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'API request failed');
    }
    return response.json();
}

export const api = {
    // Auth
    login: (username, password) => request('/login', 'POST', { username, password }),
    register: (data) => request('/register', 'POST', data),

    // Profile
    getProfile: () => request('/profile'),
    updateProfile: (data) => request('/profile', 'PUT', data),

    // Wallet
    getBalance: () => request('/wallet/balance'),
    deposit: (amount) => request('/wallet/deposit', 'POST', { amount }),

    // Matches
    joinMatch: (data) => request('/matches/join', 'POST', data),
    completeMatch: (data) => request('/matches/complete', 'POST', data),
    getHistory: () => request('/matches/history')
};
