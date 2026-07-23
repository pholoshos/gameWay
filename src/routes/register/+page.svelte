<script>
	import { auth } from '$lib/authStore';
	import { goto } from '$app/navigation';

	let username = $state('');
	let email = $state('');
	let password = $state('');
	let errorMsg = $state('');
	let loading = $state(false);

	async function handleSubmit(e) {
		e.preventDefault();
		loading = true;
		errorMsg = '';
		
		try {
			await auth.register(email, username, password, '', ''); // firstName/lastName empty for now
			await auth.login(email, password); // auto login
			goto('/');
		} catch (err) {
			errorMsg = err.message || 'Registration failed';
		} finally {
			loading = false;
		}
	}
</script>

<div class="auth-container min-h-screen flex items-center justify-center p-6">
	<div class="auth-card glass-card p-10 w-full max-w-md border border-white/10 rounded-[2.5rem] shadow-2xl animate-fade-in">
		<div class="text-center mb-10">
			<h1 class="text-3xl font-black mb-2">Create Account</h1>
			<p class="text-slate-400">Join thousands of players in the skill arena</p>
		</div>

		{#if errorMsg}
			<div class="bg-red-500/20 border border-red-500/50 text-red-200 p-4 rounded-xl mb-6 text-sm text-center">
				{errorMsg}
			</div>
		{/if}

		<form onsubmit={handleSubmit} class="space-y-6">
			<div class="form-group">
				<label for="username" class="block text-xs uppercase tracking-widest text-slate-500 mb-2 font-bold">Username</label>
				<input 
					type="text" 
					id="username" 
					bind:value={username}
					required
					class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-violet-500 transition-all"
					placeholder="NeonStriker"
				/>
			</div>

			<div class="form-group">
				<label for="email" class="block text-xs uppercase tracking-widest text-slate-500 mb-2 font-bold">Email Address</label>
				<input 
					type="email" 
					id="email" 
					bind:value={email}
					required
					class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-violet-500 transition-all"
					placeholder="player@gameway.com"
				/>
			</div>

			<div class="form-group">
				<label for="password" class="block text-xs uppercase tracking-widest text-slate-500 mb-2 font-bold">Password</label>
				<input 
					type="password" 
					id="password" 
					bind:value={password}
					required
					class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-violet-500 transition-all"
					placeholder="••••••••"
				/>
			</div>

			<button 
				type="submit" 
				class="btn-primary w-full py-4 rounded-xl font-bold text-lg shadow-[0_0_20px_rgba(124,58,237,0.3)] flex items-center justify-center gap-2"
				disabled={loading}
			>
				{#if loading}
					<div class="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
				{:else}
					Create Account
				{/if}
			</button>
		</form>

		<div class="mt-8 text-center text-sm">
			<span class="text-slate-500">Already have an account?</span>
			<a href="/login" class="text-violet-400 font-bold hover:text-violet-300 ml-1 transition-colors">Sign In</a>
		</div>
	</div>
</div>
