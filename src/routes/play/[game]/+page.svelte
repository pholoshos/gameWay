<script>
	import { page } from '$app/stores';
	import { auth } from '$lib/authStore';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { api } from '$lib/api';

	let gameId = $page.params.game;
	let user = $state(null);
	let wagerAmount = $state(10);
	
	let isPlaying = $state(false);
	let gameOver = $state(false);
	let finalScore = $state(0);
	let isProcessing = $state(false);

	const games = {
		'cybersnake': { title: 'Cyber Snake', targetScore: 50 },
		'flappybird': { title: 'Flappy Bird', targetScore: 20 },
		'gravityjump': { title: 'Gravity Jump', targetScore: 100 },
		'memorymatch': { title: 'Memory Match', targetScore: 50 },
		'speedracer': { title: 'Speed Racer', targetScore: 50 },
		'starshooter': { title: 'Star Shooter', targetScore: 50 }
	};
	
	let gameInfo = games[gameId] || { title: gameId, targetScore: 50 };

	onMount(() => {
		const unsubscribe = auth.subscribe(val => {
			user = val;
		});
		
		if (!user) {
			goto('/login');
		}

		return unsubscribe;
	});

	let currentMatchId = $state(null);

	async function startMatch() {
		if (wagerAmount > user.balance) {
			alert('Insufficient funds. Please top up your wallet.');
			return;
		}
		isProcessing = true;
		
		try {
			const res = await api.joinMatch({
				gameId,
				entryFee: wagerAmount,
				prizePool: wagerAmount * 2,
				isPractice: false
			});
			
			currentMatchId = res._id;
			
			const balanceRes = await api.getBalance();
			if (balanceRes && balanceRes.balance !== undefined) {
				await auth.updateBalance(balanceRes.balance);
			}
			
			isPlaying = true;
			gameOver = false;
		} catch (error) {
			console.error("Error joining match:", error);
			alert("Failed to start match: " + (error.message || 'Unknown error'));
		} finally {
			isProcessing = false;
		}
	}

	async function handleGameOver(score) {
		isPlaying = false;
		gameOver = true;
		finalScore = score;
		
		if (!currentMatchId) return;

		isProcessing = true;
		const isWinner = score >= gameInfo.targetScore;
		
		try {
			const res = await api.completeMatch({
				matchId: currentMatchId,
				score,
				isWinner
			});
			
			if (res && res.balance !== undefined && res.balance !== null) {
				await auth.updateBalance(res.balance);
			}
		} catch (error) {
			console.error("Error completing match:", error);
		} finally {
			isProcessing = false;
			currentMatchId = null;
		}
	}
</script>

<div class="min-h-screen bg-slate-50 text-slate-900 py-12 selection:bg-indigo-500/20">
	<div class="max-w-4xl mx-auto px-4 sm:px-6">
		<button onclick={() => goto('/')} class="flex items-center gap-2 text-slate-500 hover:text-indigo-600 font-bold mb-8 transition-colors group">
			<svg class="w-5 h-5 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
			Back to Arena
		</button>

		{#if !isPlaying && !gameOver}
			<div class="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-sm text-center max-w-2xl mx-auto">
				<h1 class="text-4xl font-black mb-4 text-slate-900">{gameInfo.title}</h1>
				<p class="text-slate-500 mb-10 text-lg font-medium">Target Score to Win: <span class="font-bold text-slate-900">{gameInfo.targetScore}</span></p>
				
				<div class="bg-slate-50 border border-slate-100 rounded-2xl p-8 mb-8 inline-block w-full">
					<label for="wager" class="block text-sm font-bold tracking-widest text-slate-500 uppercase mb-4">Set Your Wager</label>
					<div class="flex items-center justify-center gap-4">
						<button onclick={() => wagerAmount = Math.max(1, wagerAmount - 5)} class="w-12 h-12 rounded-full bg-white border border-slate-200 text-slate-600 font-bold text-xl hover:border-indigo-200 hover:text-indigo-600 shadow-sm transition-colors cursor-pointer">-</button>
						<div class="text-4xl font-black text-slate-900 w-32 tracking-tighter">${wagerAmount}</div>
						<button onclick={() => wagerAmount += 5} class="w-12 h-12 rounded-full bg-white border border-slate-200 text-slate-600 font-bold text-xl hover:border-indigo-200 hover:text-indigo-600 shadow-sm transition-colors cursor-pointer">+</button>
					</div>
					<div class="mt-4 text-sm font-medium text-slate-500">
						Potential Payout: <span class="text-emerald-600 font-bold">${wagerAmount * 2}</span>
					</div>
				</div>

				<button 
					onclick={startMatch} 
					disabled={isProcessing}
					class="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-md hover:shadow-lg transition-all disabled:opacity-50 text-lg"
				>
					{#if isProcessing}
						Locking Wager...
					{:else}
						Start Match for ${wagerAmount}
					{/if}
				</button>
			</div>
		{:else if isPlaying}
			<div class="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col" style="height: 70vh;">
				<div class="bg-slate-900 text-white px-6 py-4 flex justify-between items-center shrink-0">
					<div class="font-bold">{gameInfo.title}</div>
					<div class="text-sm font-medium opacity-80">Target: {gameInfo.targetScore}</div>
					<div class="text-emerald-400 font-bold">Prize: ${wagerAmount * 2}</div>
				</div>
				<div class="flex-1 bg-slate-100 flex items-center justify-center relative">
					<!-- Dummy Game Canvas -->
					<div class="text-center">
						<div class="w-24 h-24 mx-auto border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-6"></div>
						<p class="text-slate-500 font-bold mb-8">Game Engine Running...</p>
						<div class="flex gap-4">
							<button onclick={() => handleGameOver(gameInfo.targetScore + 10)} class="px-6 py-2 bg-emerald-100 text-emerald-700 font-bold rounded-lg border border-emerald-200 hover:bg-emerald-200 transition-colors cursor-pointer">Simulate Win</button>
							<button onclick={() => handleGameOver(gameInfo.targetScore - 10)} class="px-6 py-2 bg-red-100 text-red-700 font-bold rounded-lg border border-red-200 hover:bg-red-200 transition-colors cursor-pointer">Simulate Loss</button>
						</div>
					</div>
				</div>
			</div>
		{:else if gameOver}
			<div class="bg-white rounded-3xl p-10 border border-slate-200 shadow-sm text-center max-w-md mx-auto">
				{#if finalScore >= gameInfo.targetScore}
					<div class="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
						<svg class="w-10 h-10 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path></svg>
					</div>
					<h2 class="text-3xl font-black text-slate-900 mb-2">Victory!</h2>
					<p class="text-slate-600 font-medium mb-6">You scored {finalScore} and beat the target of {gameInfo.targetScore}.</p>
					<div class="bg-emerald-50 border border-emerald-100 rounded-2xl p-6 mb-8">
						<div class="text-sm font-bold tracking-widest text-emerald-600 uppercase mb-1">Prize Awarded</div>
						<div class="text-4xl font-black text-emerald-700">+${wagerAmount * 2}</div>
					</div>
				{:else}
					<div class="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
						<svg class="w-10 h-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M6 18L18 6M6 6l12 12"></path></svg>
					</div>
					<h2 class="text-3xl font-black text-slate-900 mb-2">Defeat</h2>
					<p class="text-slate-600 font-medium mb-6">You scored {finalScore}, falling short of the {gameInfo.targetScore} target.</p>
					<div class="bg-red-50 border border-red-100 rounded-2xl p-6 mb-8">
						<div class="text-sm font-bold tracking-widest text-red-600 uppercase mb-1">Wager Lost</div>
						<div class="text-4xl font-black text-red-700">-${wagerAmount}</div>
					</div>
				{/if}

				<button onclick={() => { gameOver = false; isPlaying = false; }} class="w-full py-4 bg-slate-900 text-white font-bold rounded-2xl hover:bg-slate-800 transition-colors shadow-md">
					Play Again
				</button>
			</div>
		{/if}
	</div>
</div>
