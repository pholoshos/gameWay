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

<div class="min-h-screen bg-slate-50 text-slate-900 selection:bg-indigo-500/20 py-12">
	<div class="max-w-3xl mx-auto px-4 sm:px-6">
		<h1 class="text-3xl font-black mb-8 text-slate-900 tracking-tight">Your Wallet</h1>

		{#if user}
			<div class="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
				<div>
					<span class="text-sm font-bold tracking-widest text-slate-500 uppercase">Available Balance</span>
					<div class="text-5xl font-black text-slate-900 mt-2">${parseFloat(user.balance || 0).toFixed(2)}</div>
				</div>
				<div class="flex gap-4 w-full sm:w-auto bg-slate-100 p-2 rounded-2xl">
					<button 
						class="flex-1 sm:flex-none px-6 py-3 font-bold rounded-xl transition-colors {activeTab === 'deposit' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-900'}"
						onclick={() => activeTab = 'deposit'}
					>
						Deposit
					</button>
					<button 
						class="flex-1 sm:flex-none px-6 py-3 font-bold rounded-xl transition-colors {activeTab === 'withdraw' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-900'}"
						onclick={() => activeTab = 'withdraw'}
					>
						Withdraw
					</button>
				</div>
			</div>

			<div class="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
				<h2 class="text-xl font-bold mb-6 text-slate-900">{activeTab === 'deposit' ? 'Add Funds' : 'Withdraw Funds'}</h2>
				
				<form onsubmit={(e) => { e.preventDefault(); handleTransaction(activeTab); }}>
					<div class="mb-6 relative">
						<span class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xl">$</span>
						{#if activeTab === 'deposit'}
							<input 
								type="number" 
								bind:value={depositAmount}
								min="1" 
								step="0.01"
								class="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-10 pr-4 text-xl font-bold text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-slate-300 placeholder:font-medium"
								placeholder="0.00"
								required
							/>
						{:else}
							<input 
								type="number" 
								bind:value={withdrawAmount}
								min="1" 
								step="0.01"
								class="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-10 pr-4 text-xl font-bold text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-slate-300 placeholder:font-medium"
								placeholder="0.00"
								required
							/>
						{/if}
					</div>

					<button 
						type="submit" 
						disabled={isProcessing}
						class="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-md hover:shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2"
					>
						{#if isProcessing}
							<div class="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
							Processing...
						{:else}
							Confirm {activeTab === 'deposit' ? 'Deposit' : 'Withdrawal'}
						{/if}
					</button>
				</form>
				
				<p class="text-sm text-slate-500 mt-6 text-center font-medium">
					{activeTab === 'deposit' 
						? 'Funds will be immediately available in your balance.' 
						: 'Withdrawals are processed to your original payment method.'}
				</p>
			</div>
		{/if}
	</div>
</div>
