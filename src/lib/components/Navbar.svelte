<script>
	import { auth } from '$lib/authStore';
	import { page } from '$app/state';

	let user = $state(null);

	$effect(() => {
		const unsubscribe = auth.subscribe(v => user = v);
		return unsubscribe;
	});
</script>

<header class="navbar-container w-full flex justify-center py-6 px-4 sm:px-8 z-50">
	<div class="max-w-[1600px] w-full flex flex-col sm:flex-row justify-between items-center gap-6">
		<a href="/" class="logo text-2xl sm:text-3xl font-extrabold tracking-tight hover:opacity-80 transition-opacity">
			game<span class="gradient-text">Way</span>
		</a>

		{#if user}
			<nav class="flex flex-col sm:flex-row items-center gap-4 sm:gap-8 w-full sm:w-auto">
				<div class="nav-links flex items-center gap-6 text-sm font-bold uppercase tracking-widest text-slate-400">
					<a href="/" class="hover:text-white transition-colors {page.url.pathname === '/' ? 'text-white' : ''}">Arena</a>
					<a href="/wallet" class="hover:text-white transition-colors {page.url.pathname === '/wallet' ? 'text-white' : ''}">Wallet</a>
					<a href="/profile" class="hover:text-white transition-colors {page.url.pathname === '/profile' ? 'text-white' : ''}">Profile</a>
				</div>

				<div class="flex items-center gap-4 w-full sm:w-auto">
					<a href="/wallet" class="wallet glass-card px-6 py-2 flex items-center gap-4 rounded-2xl w-full sm:w-auto justify-center hover:border-violet-500 transition-colors">
						<span class="wallet-label text-xs text-slate-400 font-medium">Balance:</span>
						<span class="wallet-amount text-emerald-400 font-bold text-lg sm:text-xl">${user.balance || 0}</span>
					</a>
					
					<a href="/profile" class="user-profile flex items-center gap-3 bg-white/5 px-4 py-2 rounded-2xl w-full sm:w-auto justify-center hover:bg-white/10 transition-colors">
						<img src={user.avatar} alt="" class="w-8 h-8 rounded-full border border-white/20" />
						<span class="font-bold text-sm hidden lg:block">{user.username}</span>
					</a>
					
					<button class="btn-secondary px-4 py-2 text-xs w-full sm:w-auto" onclick={() => auth.logout()}>Logout</button>
				</div>
			</nav>
		{/if}
	</div>
</header>

<style>
	.navbar-container {
		position: sticky;
		top: 0;
		background: rgba(10, 10, 12, 0.8);
		backdrop-filter: blur(20px);
		border-bottom: 1px solid rgba(255, 255, 255, 0.05);
	}
</style>
