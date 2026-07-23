<script>
	import { goto } from '$app/navigation';
	import { auth } from '$lib/authStore';

	let user = $state(null);

	$effect(() => {
		const unsubscribe = auth.subscribe(val => {
			user = val;
		});
		return unsubscribe;
	});
</script>

<!-- Header/Navigation -->
<div class="sticky top-0 z-40 bg-white border-b border-gray-200">
	<div class="max-w-7xl mx-auto px-4 md:px-8 py-4 flex justify-between items-center">
		<button 
			class="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent hover:opacity-80 transition-opacity"
			onclick={() => goto('/')}
			aria-label="Home"
		>
			<svg xmlns="http://www.w3.org/2000/svg" class="inline w-6 h-6 mr-1 -mt-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
			Predict
		</button>
		<div class="flex items-center gap-4">
			{#if user}
				<div class="text-right hidden md:block">
					<p class="text-xs text-gray-500">Balance</p>
					<p class="font-bold text-blue-600">$2,450.50</p>
				</div>
				<button 
					class="w-10 h-10 rounded-full bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-bold flex items-center justify-center hover:shadow-lg transition-shadow flex-shrink-0"
					title={user.email || 'Profile'}
					onclick={() => goto('/profile')}
					aria-label={`User profile: ${user.email || 'User'}`}
				>
					{user.email?.charAt(0).toUpperCase() || 'U'}
				</button>
			{:else}
				<button 
					class="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
					onclick={() => goto('/login')}
					aria-label="Sign in to your account"
				>
					Sign In
				</button>
				<button 
					class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
					onclick={() => goto('/signup')}
					aria-label="Create a new account"
				>
					Sign Up
				</button>
			{/if}
		</div>
	</div>
</div>
