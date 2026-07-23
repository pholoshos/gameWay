<script>
	import { onMount } from 'svelte';
	import { auth } from '$lib/authStore';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import TopNav from '$lib/components/TopNav.svelte';
	import '../app.css';

	let { children } = $props();

	onMount(() => {
		auth.init();
		
		// Protection logic
		const unsubscribe = auth.subscribe(user => {
			const isAuthRoute = page.url.pathname.startsWith('/login') || page.url.pathname.startsWith('/register');
			if (!user && !isAuthRoute) {
				// goto('/login'); // Temporarily disabled to view the UI
			} else if (user && isAuthRoute) {
				goto('/');
			}
		});

		return unsubscribe;
	});
</script>

<div class="app-layout">
	<TopNav />
	
	<main class="main-content">
		{@render children()}
	</main>
</div>

<style>
	.app-layout {
		display: flex;
		flex-direction: column;
		min-height: 100vh;
	}
	
	.main-content {
		flex: 1;
		padding-top: 1.5rem;
		padding-bottom: 4rem;
	}
</style>
