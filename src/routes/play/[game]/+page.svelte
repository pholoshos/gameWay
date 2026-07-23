<script>
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { auth } from '$lib/authStore';
	import { goto } from '$app/navigation';
	
	import CyberSnake from '$lib/components/CyberSnake.svelte';
	import FlappyBird from '$lib/components/FlappyBird.svelte';
	import GravityJump from '$lib/components/GravityJump.svelte';
	import MemoryMatch from '$lib/components/MemoryMatch.svelte';
	import SpeedRacer from '$lib/components/SpeedRacer.svelte';
	import StarShooter from '$lib/components/StarShooter.svelte';
	import ColorMatch from '$lib/components/ColorMatch.svelte';
	import GameIcon from '$lib/components/GameIcon.svelte';

	let gameId = $derived(page.params.game);
	let user = $state(null);
	
	// Wager info
	let wagerAmount = $state(5);
	let isPlaying = $state(false);
	let gameOver = $state(false);
	let finalScore = $state(0);
	let isProcessing = $state(false);
	
	const gameComponents = {
		cybersnake: CyberSnake,
		flappybird: FlappyBird,
		gravityjump: GravityJump,
		memorymatch: MemoryMatch,
		speedracer: SpeedRacer,
		starshooter: StarShooter,
		colormatch: ColorMatch
	};

	let GameComponent = $derived(gameComponents[gameId]);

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
			
			// Refresh balance from backend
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
		const isWinner = score >= 50;
		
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

<svelte:head>
	<title>Play {gameId} | GameWay</title>
</svelte:head>

<div class="min-h-screen bg-[#0B0F19] py-8 sm:py-16 px-4 sm:px-6 lg:px-8 text-slate-200 flex flex-col">
	<div class="max-w-4xl mx-auto w-full flex-1 flex flex-col">
		<div class="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
			<div>
				<button onclick={() => goto('/')} class="text-sm font-bold tracking-widest uppercase text-slate-500 hover:text-cyan-400 transition-colors mb-2 block cursor-pointer">
					&larr; Retreat to Arena
				</button>
				<h1 class="text-3xl sm:text-5xl font-black text-white capitalize tracking-tighter leading-none">
					{gameId.replace(/([A-Z])/g, ' $1').trim()}
				</h1>
			</div>
			{#if !isPlaying && !gameOver}
				<div class="text-left sm:text-right">
					<p class="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Target Score</p>
					<p class="text-xl font-bold text-emerald-400">50 PTS</p>
				</div>
			{/if}
		</div>

		{#if !isPlaying && !gameOver}
			<div class="bg-slate-900/80 border border-slate-800 p-8 sm:p-12 relative flex-1 flex flex-col justify-center items-center">
				<div class="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-cyan-500"></div>
				<div class="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-cyan-500"></div>

				<div class="max-w-sm w-full text-center">
					<GameIcon type="sword" class="w-16 h-16 mx-auto text-slate-700 mb-6" />
					<h2 class="text-2xl font-bold text-white mb-2 tracking-tight">Declare Your Stake</h2>
					<p class="text-slate-500 text-sm mb-10">Beat the target score to double your wager. Fail, and lose it all.</p>
					
					<div class="mb-8 text-left">
						<label for="wager" class="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Wager Amount (USD)</label>
						<div class="relative">
							<div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
								<span class="text-slate-400 font-bold">$</span>
							</div>
							<input 
								type="number" 
								id="wager" 
								bind:value={wagerAmount} 
								min="1"
								class="block w-full pl-8 pr-4 py-4 bg-slate-950 border border-slate-800 text-white text-2xl focus:ring-0 focus:border-cyan-500 outline-none transition-colors text-center font-bold tracking-tight"
							/>
						</div>
						<div class="flex justify-between items-center mt-3 text-xs font-bold tracking-widest uppercase">
							<span class="text-slate-500">Wallet: <span class="text-emerald-400">${user?.balance?.toFixed(2) || '0.00'}</span></span>
							<button onclick={() => wagerAmount = user?.balance} class="text-cyan-400 hover:text-cyan-300 cursor-pointer">Max</button>
						</div>
					</div>

					<button 
						onclick={startMatch}
						disabled={isProcessing || wagerAmount <= 0}
						class="w-full py-4 bg-cyan-500 text-slate-900 font-black text-sm uppercase tracking-widest hover:bg-cyan-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
					>
						{isProcessing ? 'Processing...' : 'Initiate Sequence'}
					</button>
				</div>
			</div>
		{:else if isPlaying}
			<div class="bg-[#050810] flex-1 flex justify-center items-center relative overflow-hidden border border-slate-800 p-4 sm:p-8">
				<div class="absolute inset-0 border-[4px] border-dashed border-cyan-900/30 pointer-events-none z-0 m-4 sm:m-8"></div>
				<div class="relative z-10">
					{#if GameComponent}
						<GameComponent onGameOver={handleGameOver} />
					{:else}
						<p class="text-red-400 font-bold uppercase tracking-widest">System Error: Module Not Found</p>
					{/if}
				</div>
			</div>
		{:else if gameOver}
			<div class="bg-slate-900/80 border border-slate-800 p-8 sm:p-16 text-center max-w-2xl mx-auto w-full relative">
				<h2 class="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">Simulation Complete</h2>
				<div class="text-6xl sm:text-8xl font-black text-white mb-10 tracking-tighter">
					{finalScore}<span class="text-2xl text-slate-500 tracking-normal">PTS</span>
				</div>
				
				<div class="bg-slate-950 p-6 sm:p-8 border border-slate-800 mb-10 text-left">
					{#if finalScore >= 50}
						<div class="flex items-start gap-4">
							<div class="w-10 h-10 bg-emerald-500/20 flex items-center justify-center shrink-0">
								<svg class="w-6 h-6 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
							</div>
							<div>
								<div class="text-emerald-400 font-bold uppercase tracking-widest mb-1">Target Acquired</div>
								<p class="text-slate-400 text-sm">Wager successful. <span class="text-white font-bold">${(wagerAmount * 2).toFixed(2)}</span> has been credited to your wallet.</p>
							</div>
						</div>
					{:else}
						<div class="flex items-start gap-4">
							<div class="w-10 h-10 bg-red-500/20 flex items-center justify-center shrink-0">
								<svg class="w-6 h-6 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
							</div>
							<div>
								<div class="text-red-400 font-bold uppercase tracking-widest mb-1">Target Missed</div>
								<p class="text-slate-400 text-sm">Score insufficient. Wager of <span class="text-white font-bold">${wagerAmount.toFixed(2)}</span> has been forfeited.</p>
							</div>
						</div>
					{/if}
				</div>
				
				<div class="flex flex-col sm:flex-row gap-4">
					<button 
						onclick={() => { isPlaying = false; gameOver = false; }}
						class="flex-1 py-4 bg-cyan-500 text-slate-900 font-black text-sm uppercase tracking-widest hover:bg-cyan-400 transition-colors cursor-pointer"
					>
						Play Again
					</button>
					<button 
						onclick={() => goto('/')}
						class="flex-1 py-4 border border-slate-700 text-slate-300 font-black text-sm uppercase tracking-widest hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
					>
						Exit to Arena
					</button>
				</div>
			</div>
		{/if}
	</div>
</div>

<style>
	:global(body) {
		background-color: #0B0F19;
		color: #e2e8f0;
	}
</style>
