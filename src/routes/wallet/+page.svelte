<script>
	import { auth } from '$lib/authStore';
	let user = $state(null);
	let amount = $state(10);
	let loading = $state(false);
	let success = $state(false);

	$effect(() => {
		const unsubscribe = auth.subscribe(v => user = v);
		return unsubscribe;
	});

	async function addFunds() {
		if (amount <= 0) return;
		loading = true;
		// Simulate payment delay
		await new Promise(r => setTimeout(r, 1500));
		auth.updateBalance((user.balance || 0) + amount);
		loading = false;
		success = true;
		setTimeout(() => success = false, 3000);
	}
</script>

<svelte:head>
	<title>Wallet | gameWay</title>
</svelte:head>

<div class="wallet-page p-8 max-w-4xl mx-auto w-full animate-fade-in">
	<div class="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12">
		<!-- Balance Card -->
		<div class="glass-card p-10 flex flex-col justify-center items-center text-center border border-white/10 rounded-[3rem] shadow-2xl relative overflow-hidden">
			<div class="absolute top-0 left-0 w-full h-1 bg-emerald-500"></div>
			<span class="text-slate-500 uppercase tracking-widest text-xs font-bold mb-4">Available Balance</span>
			<h1 class="text-7xl font-black text-emerald-400 mb-2">${user?.balance || 0}</h1>
			<p class="text-slate-400 text-sm">Ready for the Arena</p>
		</div>

		<!-- Add Funds Card -->
		<div class="glass-card p-10 border border-white/10 rounded-[3rem] shadow-2xl">
			<h2 class="text-2xl font-black mb-6">Add Funds</h2>
			
			<div class="space-y-6">
				<div class="amount-selector grid grid-cols-3 gap-3">
					{#each [10, 25, 50, 100, 250, 500] as val}
						<button 
							class="py-3 rounded-xl border font-bold transition-all {amount === val ? 'bg-violet-500 border-violet-500 shadow-lg shadow-violet-500/20' : 'bg-white/5 border-white/10 hover:border-white/20 text-slate-400'}"
							onclick={() => amount = val}
						>
							${val}
						</button>
					{/each}
				</div>

				<div class="custom-amount">
					<label class="block text-xs uppercase text-slate-500 font-bold mb-2">Custom Amount</label>
					<div class="relative">
						<span class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-bold">$</span>
						<input 
							type="number" 
							bind:value={amount}
							class="w-full bg-white/5 border border-white/10 rounded-2xl pl-8 pr-4 py-4 text-xl font-black focus:outline-none focus:border-violet-500 transition-all"
						/>
					</div>
				</div>

				<button 
					class="btn-primary w-full py-5 rounded-2xl text-xl font-black shadow-[0_10px_30px_rgba(124,58,237,0.4)] transition-all hover:scale-[1.02] disabled:opacity-50 flex items-center justify-center gap-3"
					onclick={addFunds}
					disabled={loading || amount <= 0}
				>
					{#if loading}
						<div class="loader-sm"></div>
						Processing...
					{:else if success}
						<span class="text-emerald-400">✓ Funds Added</span>
					{:else}
						Deposit Funds
					{/if}
				</button>
			</div>
		</div>
	</div>

	<!-- Transaction History (Mock) -->
	<div class="mt-12">
		<h2 class="text-xl font-black mb-6 px-4">Recent Activity</h2>
		<div class="glass-card overflow-hidden border border-white/10 rounded-[2rem]">
			<div class="divide-y divide-white/5">
				<div class="p-4 flex justify-between items-center bg-white/5">
					<div class="flex items-center gap-4">
						<div class="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400">↓</div>
						<div>
							<div class="font-bold">Deposit</div>
							<div class="text-xs text-slate-500">Today, 2:45 PM</div>
						</div>
					</div>
					<div class="font-black text-emerald-400">+$50.00</div>
				</div>
				<div class="p-4 flex justify-between items-center">
					<div class="flex items-center gap-4">
						<div class="w-10 h-10 rounded-full bg-violet-500/10 flex items-center justify-center text-violet-400">↑</div>
						<div>
							<div class="font-bold">Arena Entry - Flappy Challenge</div>
							<div class="text-xs text-slate-500">Yesterday, 10:12 AM</div>
						</div>
					</div>
					<div class="font-black text-rose-400">-$10.00</div>
				</div>
			</div>
		</div>
	</div>
</div>

<style>
	.loader-sm {
		width: 20px;
		height: 20px;
		border: 2px solid rgba(255,255,255,0.2);
		border-top-color: white;
		border-radius: 50%;
		animation: spin 0.8s linear infinite;
	}
	@keyframes spin { to { transform: rotate(360deg); } }
</style>
