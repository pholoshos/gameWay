import { writable } from 'svelte/store';

const createUserStore = () => {
	const { subscribe, set, update } = writable(null);

	return {
		subscribe,
		login: (email, password) => {
			// Mock login
			const user = {
				email,
				username: email.split('@')[0],
				balance: 100,
				avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + email
			};
			localStorage.setItem('user', JSON.stringify(user));
			set(user);
			return true;
		},
		register: (email, username, password) => {
			// Mock register
			const user = {
				email,
				username,
				balance: 100,
				avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + username
			};
			localStorage.setItem('user', JSON.stringify(user));
			set(user);
			return true;
		},
		logout: () => {
			localStorage.removeItem('user');
			set(null);
		},
		init: () => {
			const savedUser = localStorage.getItem('user');
			if (savedUser) {
				set(JSON.parse(savedUser));
			}
		},
		updateBalance: (newBalance) => {
			update(user => {
				if (user) {
					const updated = { ...user, balance: newBalance };
					localStorage.setItem('user', JSON.stringify(updated));
					return updated;
				}
				return user;
			});
		}
	};
};

export const auth = createUserStore();
