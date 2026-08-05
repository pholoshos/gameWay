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

const AUTH_URL = 'http://localhost:3000/gameWay';

export const api = {
    // Auth
    login: async (username, password) => {
        const res = await fetch(`${AUTH_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password, app: 'gameWay' })
        });
        if (!res.ok) {
            const error = await res.json().catch(() => res.text());
            throw new Error(error.message || error || 'Login failed');
        }
        return res.json();
    },
    register: async (data) => {
        const res = await fetch(`${AUTH_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...data, app: 'gameWay' })
        });
        if (!res.ok) {
            const error = await res.json().catch(() => res.text());
            throw new Error(error.message || error || 'Registration failed');
        }
        return res.json();
    },

    // Profile
    getProfile: () => request('/profile'),
    updateProfile: (data) => request('/profile', 'PUT', data),

    // Wallet
    getBalance: () => request('/wallet/balance'),
    deposit: (amount) => request('/wallet/deposit', 'POST', { amount }),
    withdraw: (amount) => request('/wallet/withdraw', 'POST', { amount }),

    // Matches / Challenges
    createChallenge: (gameId, wager) => request('/challenges', 'POST', { gameId, wager }),
    acceptChallenge: (challengeId) => request(`/challenges/${challengeId}/accept`, 'POST'),
    joinMatch: (data) => request('/matches/join', 'POST', data),
    completeMatch: (data) => request('/matches/complete', 'POST', data), // Submit score/winner
    getHistory: () => request('/matches/history')
};
