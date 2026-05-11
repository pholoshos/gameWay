<script>
	import { onMount } from 'svelte';
	import { auth } from '$lib/authStore';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import Navbar from '$lib/components/Navbar.svelte';
	import '../app.css';

	let { children } = $props();

	onMount(() => {
		auth.init();
		
		// Protection logic
		const unsubscribe = auth.subscribe(user => {
			const isAuthRoute = page.url.pathname.startsWith('/login') || page.url.pathname.startsWith('/register');
			if (!user && !isAuthRoute) {
				goto('/login');
			} else if (user && isAuthRoute) {
				goto('/');
			}
		});

		return unsubscribe;
	});
</script>

<div class="app-container">
	<div class="floating-blob" style="top: 10%; left: 10%;"></div>
	<div class="floating-blob" style="bottom: 10%; right: 10%; background: var(--secondary);"></div>
	<Navbar />
	{@render children()}
</div>

<style>
	.app-container {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
	}
</style>
