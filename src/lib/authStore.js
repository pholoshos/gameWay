import { writable } from 'svelte/store';
import { api } from './api';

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
		updateBalance: async (newBalance) => {
			// In a real app, you'd probably just call sync() after a transaction
			// but for now let's keep the immediate update feel
			update(user => {
				if (user) {
					const updated = { ...user, balance: newBalance };
					localStorage.setItem('user', JSON.stringify(updated));
					return updated;
				}
				return user;
			});
		},
		updateProfile: async (username, avatar) => {
			try {
				const updatedProfile = await api.updateProfile({ username, avatar });
				update(user => {
					const updated = { ...user, ...updatedProfile };
					localStorage.setItem('user', JSON.stringify(updated));
					return updated;
				});
			} catch (error) {
				console.error("Failed to update profile:", error);
			}
		},
		sync: async () => {
			try {
				const profile = await api.getProfile();
				const { balance } = await api.getBalance();
				update(user => {
					const updated = { ...user, ...profile, balance };
					localStorage.setItem('user', JSON.stringify(updated));
					return updated;
				});
			} catch (error) {
				console.error("Sync failed:", error);
			}
		}
	};
};

export const auth = createUserStore();
