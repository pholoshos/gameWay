<script>
	import { auth } from '$lib/authStore';
	import { goto } from '$app/navigation';

	let email = $state('');
	let password = $state('');
	let loading = $state(false);

	let errorMsg = $state('');

	async function handleSubmit(e) {
		e.preventDefault();
		loading = true;
		errorMsg = '';
		
		try {
			await auth.login(email, password);
			goto('/');
		} catch (err) {
			errorMsg = err.message || 'Login failed';
		} finally {
			loading = false;
		}
	}
</script>

<div class="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center p-4 sm:p-6 selection:bg-indigo-500/20">
	<div class="bg-white rounded-3xl p-8 sm:p-12 w-full max-w-md shadow-xl border border-slate-100">
		<div class="text-center mb-10">
			<h1 class="text-3xl font-black mb-2 text-slate-900 tracking-tight">Welcome Back</h1>
			<p class="text-slate-500 font-medium">Log in to access the arena</p>
		</div>

		{#if errorMsg}
			<div class="bg-red-50 border border-red-100 text-red-600 p-4 rounded-2xl mb-6 text-sm font-medium text-center">
				{errorMsg}
			</div>
		{/if}

		<form onsubmit={handleSubmit} class="space-y-6">
			<div>
				<label for="email" class="block text-xs uppercase tracking-widest text-slate-500 mb-2 font-bold">Email or Username</label>
				<input 
					type="text" 
					id="email" 
					bind:value={email}
					required
					class="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-4 text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium placeholder:text-slate-400"
					placeholder="player@gameway.com"
				/>
			</div>

			<div>
				<label for="password" class="block text-xs uppercase tracking-widest text-slate-500 mb-2 font-bold">Password</label>
				<input 
					type="password" 
					id="password" 
					bind:value={password}
					required
					class="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-4 text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium placeholder:text-slate-400"
					placeholder="••••••••"
				/>
			</div>

			<button 
				type="submit" 
				class="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-md hover:shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer mt-8"
				disabled={loading}
			>
				{#if loading}
					<div class="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
					Processing...
				{:else}
					Sign In
				{/if}
			</button>
		</form>

		<div class="mt-8 pt-6 border-t border-slate-100 text-center">
			<span class="text-sm font-medium text-slate-500">Don't have an account?</span>
			<a href="/register" class="text-indigo-600 font-bold hover:text-indigo-500 ml-1 transition-colors">Join the Arena</a>
		</div>
	</div>
</div>
