import { writable } from 'svelte/store';
import { api } from './api';
import { goto } from '$app/navigation';

const createUserStore = () => {
	const { subscribe, set, update } = writable(null);

	return {
		subscribe,
		login: async (username, password) => {
			try {
				const response = await api.login(username, password);
				localStorage.setItem('user', JSON.stringify(response));
				set(response.user);
				return true;
			} catch (error) {
				console.error("Login failed:", error);
				throw error;
			}
		},
		register: async (email, username, password, firstName, lastName) => {
			try {
				await api.register({ email, username, password, firstName, lastName });
				return true;
			} catch (error) {
				console.error("Registration failed:", error);
				throw error;
			}
		},
		logout: () => {
			localStorage.removeItem('user');
			set(null);
			goto('/login');
		},
		init: () => {
			const savedUser = localStorage.getItem('user');
			if (savedUser) {
				const parsed = JSON.parse(savedUser);
				set(parsed.user);
			}
		},
		updateBalance: async (newBalance) => {
			update(user => {
				if (user) {
					const updated = { ...user, balance: newBalance };
					// Syncing local storage for persistence between syncs
					const fullUser = JSON.parse(localStorage.getItem('user'));
					localStorage.setItem('user', JSON.stringify({ ...fullUser, user: updated }));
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
					const fullUser = JSON.parse(localStorage.getItem('user'));
					localStorage.setItem('user', JSON.stringify({ ...fullUser, user: updated }));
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
					const fullUser = JSON.parse(localStorage.getItem('user'));
					localStorage.setItem('user', JSON.stringify({ ...fullUser, user: updated }));
					return updated;
				});
			} catch (error) {
				console.error("Sync failed:", error);
			}
		}
	};
};

export const auth = createUserStore();
