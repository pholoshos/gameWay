<script>
	import { onMount } from 'svelte';
	import { auth } from '$lib/authStore';
	import { api } from '$lib/api';
	import { goto } from '$app/navigation';

	let user = $state(null);
	let depositAmount = $state('');
	let withdrawAmount = $state('');
	let activeTab = $state('deposit');
	let isProcessing = $state(false);

	onMount(() => {
		const unsubscribe = auth.subscribe(val => {
			user = val;
		});
		
		if (!user) {
			goto('/login');
		}

		return unsubscribe;
	});

	async function handleTransaction(type) {
		const amount = type === 'deposit' ? parseFloat(depositAmount) : parseFloat(withdrawAmount);
		if (!amount || amount <= 0) return;
		if (type === 'withdraw' && amount > user.balance) {
			alert('Insufficient funds');
			return;
		}

		isProcessing = true;
		
		try {
			let res;
			if (type === 'deposit') {
				res = await api.deposit(amount);
				depositAmount = '';
			} else {
				res = await api.withdraw(amount);
				withdrawAmount = '';
			}
			
			// Update the local auth store with the new balance from the server
			if (res && res.balance !== undefined) {
				await auth.updateBalance(res.balance);
			}
			
			alert(`Successfully ${type === 'deposit' ? 'deposited' : 'withdrew'} $${amount.toFixed(2)}`);
		} catch (error) {
			console.error(`Error during ${type}:`, error);
			alert(`Failed to complete transaction: ${error.message || 'Unknown error'}`);
		} finally {
			isProcessing = false;
		}
	}
</script>

<svelte:head>
	<title>Wallet | GameWay</title>
</svelte:head>

{#if user}
<div class="min-h-screen bg-[#0B0F19] py-8 sm:py-12 px-4 sm:px-6 lg:px-8 text-slate-200">
	<div class="max-w-xl mx-auto">
		
		<div class="mb-8 flex items-center justify-between">
			<h1 class="text-2xl sm:text-3xl font-black text-white tracking-tight">Your Wallet</h1>
			<button onclick={() => goto('/')} class="text-sm font-bold tracking-widest uppercase text-slate-500 hover:text-cyan-400 transition-colors cursor-pointer">
				Return
			</button>
		</div>

		<!-- Balance Area -->
		<div class="mb-10 text-center">
			<p class="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Available Balance</p>
			<div class="text-5xl sm:text-6xl font-black text-white tracking-tighter">
				<span class="text-emerald-400">$</span>{parseFloat(user.balance || 0).toFixed(2)}
			</div>
		</div>

		<!-- Main Card -->
		<div class="bg-slate-900/80 border border-slate-800 p-6 sm:p-8 relative">
			<!-- Subtle corner accents -->
			<div class="absolute top-0 left-0 w-2 h-2 border-t border-l border-cyan-500"></div>
			<div class="absolute top-0 right-0 w-2 h-2 border-t border-r border-cyan-500"></div>
			<div class="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-cyan-500"></div>
			<div class="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-cyan-500"></div>

			<!-- Tabs -->
			<div class="flex mb-8 border-b border-slate-800">
				<button 
					class="flex-1 pb-4 text-center font-bold text-sm sm:text-base uppercase tracking-wider transition-colors {activeTab === 'deposit' ? 'text-cyan-400 border-b-2 border-cyan-400' : 'text-slate-500 hover:text-slate-300'} cursor-pointer"
					onclick={() => activeTab = 'deposit'}
				>
					Deposit
				</button>
				<button 
					class="flex-1 pb-4 text-center font-bold text-sm sm:text-base uppercase tracking-wider transition-colors {activeTab === 'withdraw' ? 'text-cyan-400 border-b-2 border-cyan-400' : 'text-slate-500 hover:text-slate-300'} cursor-pointer"
					onclick={() => activeTab = 'withdraw'}
				>
					Withdraw
				</button>
			</div>

			<div>
				{#if activeTab === 'deposit'}
					<div class="space-y-6">
						<div>
							<label for="deposit-amount" class="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Amount to Deposit (USD)</label>
							<div class="relative">
								<div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
									<span class="text-slate-400 font-bold">$</span>
								</div>
								<input 
									type="number" 
									id="deposit-amount" 
									bind:value={depositAmount} 
									placeholder="0.00"
									min="1"
									class="block w-full pl-8 pr-4 py-4 bg-slate-950 border border-slate-800 text-white text-xl focus:ring-0 focus:border-cyan-500 outline-none transition-colors"
								/>
							</div>
						</div>
						
						<div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
							<button onclick={() => depositAmount = 10} class="py-3 border border-slate-800 text-slate-400 font-bold hover:bg-slate-800 hover:text-white transition-colors cursor-pointer">$10</button>
							<button onclick={() => depositAmount = 25} class="py-3 border border-slate-800 text-slate-400 font-bold hover:bg-slate-800 hover:text-white transition-colors cursor-pointer">$25</button>
							<button onclick={() => depositAmount = 50} class="py-3 border border-slate-800 text-slate-400 font-bold hover:bg-slate-800 hover:text-white transition-colors cursor-pointer">$50</button>
							<button onclick={() => depositAmount = 100} class="py-3 border border-slate-800 text-slate-400 font-bold hover:bg-slate-800 hover:text-white transition-colors cursor-pointer">$100</button>
						</div>

						<button 
							onclick={() => handleTransaction('deposit')}
							disabled={isProcessing || !depositAmount || depositAmount <= 0}
							class="w-full mt-6 py-4 bg-cyan-500 text-slate-900 font-black text-sm uppercase tracking-widest hover:bg-cyan-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
						>
							{isProcessing ? 'Processing...' : 'Confirm Deposit'}
						</button>
					</div>
				{:else}
					<div class="space-y-6">
						<div>
							<label for="withdraw-amount" class="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Amount to Withdraw (USD)</label>
							<div class="relative">
								<div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
									<span class="text-slate-400 font-bold">$</span>
								</div>
								<input 
									type="number" 
									id="withdraw-amount" 
									bind:value={withdrawAmount} 
									placeholder="0.00"
									max={user.balance}
									min="1"
									class="block w-full pl-8 pr-4 py-4 bg-slate-950 border border-slate-800 text-white text-xl focus:ring-0 focus:border-cyan-500 outline-none transition-colors"
								/>
							</div>
							<div class="flex justify-between mt-3 text-xs font-bold tracking-widest uppercase">
								<span class="text-slate-500">Available: <span class="text-emerald-400">${parseFloat(user.balance || 0).toFixed(2)}</span></span>
								<button onclick={() => withdrawAmount = user.balance} class="text-cyan-400 hover:text-cyan-300 cursor-pointer">Max out</button>
							</div>
						</div>

						<button 
							onclick={() => handleTransaction('withdraw')}
							disabled={isProcessing || !withdrawAmount || withdrawAmount <= 0 || withdrawAmount > user.balance}
							class="w-full mt-6 py-4 border-2 border-slate-700 text-slate-300 font-black text-sm uppercase tracking-widest hover:bg-slate-800 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
						>
							{isProcessing ? 'Processing...' : 'Confirm Withdrawal'}
						</button>
					</div>
				{/if}
			</div>
		</div>

	</div>
</div>
{/if}

<style>
	:global(body) {
		background-color: #0B0F19;
		color: #e2e8f0;
	}
</style>
