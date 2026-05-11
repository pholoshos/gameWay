<script>
	import { onMount } from 'svelte';
	import { auth } from '$lib/authStore';
	import { goto } from '$app/navigation';
	import FlappyBird from './FlappyBird.svelte';
	import MemoryMatch from './MemoryMatch.svelte';
	import SpeedRacer from './SpeedRacer.svelte';
	import CyberSnake from './CyberSnake.svelte';
	import StarShooter from './StarShooter.svelte';
	import GravityJump from './GravityJump.svelte';
	import ColorMatch from './ColorMatch.svelte';
	import GameIcon from './GameIcon.svelte';

	let user = $state(null);

	onMount(() => {
		const unsubscribe = auth.subscribe(val => {
			user = val;
		});
		return unsubscribe;
	});

	let lobbyState = $state('menu'); // menu, searching, waiting, playing, results
	let selectedGame = $state('flappy'); // flappy, memory, speed
	let isPractice = $state(false);
	let players = $state([]);
	let timer = $state(0);
	let entryFee = $state(10);
	let prizePool = $state(18);
	let currentScore = $state(0);
	let opponentScore = $state(0);
	let winner = $state(null);

	const games = [
		{ id: 'flappy', name: 'Flappy Challenge', icon: 'flappy', fee: 10, prize: 18, desc: 'Highest score wins!', category: 'Action' },
		{ id: 'memory', name: 'Memory Match', icon: 'memory', fee: 15, prize: 27, desc: 'Match pairs fast!', category: 'Puzzle' },
		{ id: 'speed', name: 'Speed Racer', icon: 'speed', fee: 12, prize: 22, desc: 'Dodge the blocks!', category: 'Racing' },
		{ id: 'snake', name: 'Cyber Snake', icon: 'snake', fee: 8, prize: 14, desc: 'Grow your empire.', category: 'Action' },
		{ id: 'stars', name: 'Star Shooter', icon: 'stars', fee: 20, prize: 35, desc: 'Defend the galaxy!', category: 'Action' },
		{ id: 'jump', name: 'Gravity Jump', icon: 'jump', fee: 10, prize: 18, desc: 'Don\'t look down.', category: 'Arcade' },
		{ id: 'color', name: 'Color Match', icon: 'color', fee: 5, prize: 9, desc: 'Fastest eyes wins!', category: 'Puzzle' }
	];

	let searchQuery = $state('');
	let selectedCategory = $state('All');
	const categories = ['All', 'Action', 'Puzzle', 'Racing', 'Arcade'];

	const filteredGames = $derived(
		games.filter(game => {
			const matchesSearch = game.name.toLowerCase().includes(searchQuery.toLowerCase());
			const matchesCategory = selectedCategory === 'All' || game.category === selectedCategory;
			return matchesSearch && matchesCategory;
		})
	);

	const avatars = [
		'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
		'https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka',
		'https://api.dicebear.com/7.x/avataaars/svg?seed=Milo'
	];

	function startSearch(practice = false) {
		isPractice = practice;
		lobbyState = 'searching';
		players = [{ name: 'You', avatar: avatars[0], score: 0 }];
		
		const searchTime = isPractice ? 500 : 2000;

		// Simulate finding an opponent
		setTimeout(() => {
			players = [
				...players,
				{ name: isPractice ? 'Training Bot' : 'DarkKnight99', avatar: avatars[1], score: 0 }
			];
			lobbyState = 'waiting';
			startCountdown();
		}, searchTime);
	}

	function startCountdown() {
		timer = 3;
		const interval = setInterval(() => {
			timer--;
			if (timer === 0) {
				clearInterval(interval);
				lobbyState = 'playing';
			}
		}, 1000);
	}

	function handleGameOver(score) {
		currentScore = score;
		lobbyState = 'results';
		
		// Simulate opponent score
		opponentScore = Math.floor(Math.random() * (score + 5));
		
		if (currentScore > opponentScore) {
			winner = 'You';
			if (!isPractice) auth.updateBalance(user.balance + prizePool);
		} else if (currentScore < opponentScore) {
			winner = isPractice ? 'Bot' : 'DarkKnight99';
			if (!isPractice) auth.updateBalance(user.balance - entryFee);
		} else {
			winner = 'Draw';
		}
	}

	function backToMenu() {
		lobbyState = 'menu';
		winner = null;
		currentScore = 0;
		opponentScore = 0;
	}
</script>

<div class="lobby-wrapper mx-auto p-8 w-full">
	<main class="lobby-content w-full flex justify-center">
		{#if lobbyState === 'menu'}
			<div class="menu-view animate-fade-in w-full flex justify-center">
				<div class="hero-card glass-card p-6 sm:p-10 text-center max-w-[1400px] w-full border border-white/10 rounded-[2rem] sm:rounded-[3rem] shadow-2xl">
					<div class="mb-10">
						<h2 class="text-4xl font-black mb-2 tracking-tight">The Arena</h2>
						<p class="text-slate-400">Select a challenge and prove your skills.</p>
					</div>
					
					<!-- Search & Filters -->
					<div class="filters flex flex-col lg:flex-row gap-4 mb-8">
						<div class="search-box relative flex-1">
							<span class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">🔍</span>
							<input 
								type="text" 
								bind:value={searchQuery}
								placeholder="Search games..." 
								class="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:border-violet-500 transition-all"
							/>
						</div>
						<div class="category-tabs flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
							{#each categories as category}
								<button 
									class="px-5 py-2 rounded-xl text-sm font-bold transition-all border {selectedCategory === category ? 'bg-violet-500 border-violet-500 text-white shadow-lg shadow-violet-500/20' : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/20'}"
									onclick={() => selectedCategory = category}
								>
									{category}
								</button>
							{/each}
						</div>
					</div>

					<!-- Game Grid -->
					<div class="game-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-8 mb-10 max-h-[700px] overflow-y-auto pr-2 custom-scrollbar">
						{#each filteredGames as game}
							<button 
								class="game-card group p-6 rounded-[2rem] border transition-all relative flex flex-col items-center text-center min-w-[280px] {selectedGame === game.id ? 'border-violet-500 bg-violet-500/10 shadow-[0_0_20px_rgba(124,58,237,0.2)]' : 'border-white/5 bg-white/5 hover:border-white/20'}"
								onclick={() => {
									selectedGame = game.id;
									entryFee = game.fee;
									prizePool = game.prize;
								}}
							>
								<div class="category-badge absolute top-4 right-4 text-[10px] font-black uppercase tracking-widest px-2 py-1 bg-white/5 rounded-lg text-slate-500">
									{game.category}
								</div>
								
								<div class="game-icon-wrapper w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center text-violet-400 mb-4 group-hover:scale-110 transition-transform">
									<GameIcon type={game.icon} class="w-8 h-8" />
								</div>
								
								<h3 class="font-bold text-lg mb-1">{game.name}</h3>
								<p class="text-xs text-slate-500 mb-6">{game.desc}</p>
								
								<div class="mt-auto w-full flex justify-between items-center pt-4 border-t border-white/5">
									<div class="text-left">
										<div class="text-[10px] uppercase text-slate-500 font-bold">Stakes</div>
										<div class="font-black text-emerald-400">${game.prize}</div>
									</div>
									<div class="px-3 py-1 bg-violet-500/10 rounded-lg text-xs font-bold text-violet-400">
										${game.fee} Fee
									</div>
								</div>
							</button>
						{/each}
					</div>

					<div class="flex flex-col sm:flex-row gap-4">
						<button 
							class="btn-secondary flex-1 py-5 rounded-2xl text-xl font-bold transition-all hover:scale-[1.02] disabled:opacity-50" 
							onclick={() => startSearch(true)}
							disabled={!selectedGame}
						>
							Practice Run
						</button>
						<button 
							class="btn-primary flex-[2] py-5 rounded-2xl text-xl font-black shadow-[0_10px_30px_rgba(124,58,237,0.4)] transition-all hover:scale-[1.02] disabled:opacity-50 disabled:grayscale" 
							onclick={() => startSearch(false)}
							disabled={!selectedGame}
						>
							Enter Competition
						</button>
					</div>
				</div>
			</div>

		{:else if lobbyState === 'searching'}
			<div class="searching-view animate-fade-in text-center pt-20">
				<div class="loader w-16 h-16 border-4 border-white/10 border-t-violet-500 rounded-full mx-auto mb-8 animate-spin"></div>
				<h3 class="text-2xl font-semibold mb-12">Finding Opponent...</h3>
				<div class="player-slots flex justify-center gap-12 mb-12">
					<div class="player-slot active w-32 h-32 bg-white/5 rounded-3xl flex flex-col items-center justify-center border border-violet-500/30">
						<img src={avatars[0]} alt="You" class="w-16 h-16 rounded-full mb-2" />
						<span class="text-sm font-medium">You</span>
					</div>
					<div class="player-slot empty w-32 h-32 bg-white/5 rounded-3xl flex items-center justify-center border border-white/5">
						<div class="pulse w-10 h-10 rounded-full bg-violet-500/20 animate-pulse"></div>
					</div>
				</div>
				<button class="btn-secondary text-sm opacity-50 hover:opacity-100" onclick={backToMenu}>Cancel Search</button>
			</div>

		{:else if lobbyState === 'waiting'}
			<div class="waiting-view animate-fade-in text-center">
				<h1 class="text-3xl font-bold mb-8">Match Found!</h1>
				<div class="match-up flex items-center justify-center gap-12 mb-12">
					<div class="player flex flex-col items-center">
						<img src={players[0].avatar} alt="" class="w-24 h-24 rounded-full border-4 border-violet-500 mb-3 shadow-[0_0_20px_rgba(124,58,237,0.3)]" />
						<span class="font-semibold">{players[0].name}</span>
					</div>
					<div class="vs text-5xl font-black italic text-slate-700">VS</div>
					<div class="player flex flex-col items-center">
						<img src={players[1].avatar} alt="" class="w-24 h-24 rounded-full border-4 border-emerald-500 mb-3 shadow-[0_0_20px_rgba(16,185,129,0.3)]" />
						<span class="font-semibold">{players[1].name}</span>
					</div>
				</div>
				<div class="countdown text-4xl font-black text-violet-400">Starting in {timer}...</div>
			</div>

		{:else if lobbyState === 'playing'}
			<div class="game-view flex justify-center items-center py-8">
				{#if selectedGame === 'flappy'}
					<FlappyBird onGameOver={handleGameOver} gameState="playing" />
				{:else if selectedGame === 'memory'}
					<MemoryMatch onGameOver={handleGameOver} />
				{:else if selectedGame === 'speed'}
					<SpeedRacer onGameOver={handleGameOver} gameState="playing" />
				{:else if selectedGame === 'snake'}
					<CyberSnake onGameOver={handleGameOver} />
				{:else if selectedGame === 'stars'}
					<StarShooter onGameOver={handleGameOver} />
				{:else if selectedGame === 'jump'}
					<GravityJump onGameOver={handleGameOver} />
				{:else if selectedGame === 'color'}
					<ColorMatch onGameOver={handleGameOver} />
				{/if}
			</div>

		{:else if lobbyState === 'results'}
			<div class="results-view animate-fade-in flex justify-center">
				<div class="result-card glass-card p-12 max-w-sm w-full text-center rounded-[2rem] border border-white/10 shadow-2xl">
					<h2 class="text-3xl font-black mb-8 {winner === 'You' ? 'text-emerald-400' : 'text-rose-400'}">
						{winner === 'You' ? '🎉 YOU WON!' : winner === 'Draw' ? '🤝 DRAW' : '💀 YOU LOST'}
					</h2>
					<div class="final-scores bg-black/30 p-6 rounded-2xl mb-8">
						<div class="score-row flex justify-between items-center mb-4">
							<span class="text-slate-400">Your Score:</span>
							<span class="text-2xl font-bold">{currentScore}</span>
						</div>
						<div class="score-row flex justify-between items-center">
							<span class="text-slate-400">Opponent:</span>
							<span class="text-2xl font-bold">{opponentScore}</span>
						</div>
					</div>
					<div class="payout text-5xl font-black mb-8">
						{#if isPractice}
							<span class="text-slate-500 text-2xl">Practice Session Complete</span>
						{:else if winner === 'You'}
							<span class="text-emerald-400">+${prizePool}</span>
						{:else if winner === 'Draw'}
							<span class="text-slate-400">Refunded</span>
						{:else}
							<span class="text-rose-400">-${entryFee}</span>
						{/if}
					</div>
					<div class="flex flex-col gap-3">
						<button class="btn-primary w-full py-4 rounded-xl font-bold" onclick={() => startSearch(isPractice)}>
							{isPractice ? 'Practice Again' : 'Find New Match'}
						</button>
						<button class="btn-secondary w-full py-3 rounded-xl font-bold text-sm opacity-60 hover:opacity-100" onclick={backToMenu}>
							Back to Arena
						</button>
					</div>
				</div>
			</div>
		{/if}
	</main>
</div>

<style>
	.lobby-wrapper {
		max-width: 1600px;
		margin: 0 auto;
		padding: 2rem 1rem;
		width: 100%;
	}

	@media (min-width: 640px) {
		.lobby-wrapper {
			padding: 4rem 2rem;
		}
	}

	.lobby-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 3rem;
	}

	.logo {
		font-size: 2rem;
		font-weight: 800;
	}

	.wallet {
		padding: 0.5rem 1.5rem;
		display: flex;
		align-items: center;
		gap: 1rem;
	}

	.wallet-amount {
		color: var(--secondary);
		font-weight: 700;
		font-size: 1.2rem;
	}

	.hero-card {
		padding: 3rem;
		text-align: center;
		margin: 0 auto;
	}

	.hero-card h2 {
		font-size: 2.5rem;
		margin-bottom: 1rem;
	}

	.stats {
		display: flex;
		justify-content: space-around;
		margin: 2rem 0;
	}

	.stat-item {
		display: flex;
		flex-direction: column;
	}

	.stat-item .label {
		font-size: 0.9rem;
		color: var(--text-muted);
	}

	.stat-item .value {
		font-size: 1.5rem;
		font-weight: 700;
	}

	.text-accent { color: var(--accent); }
	.text-secondary { color: var(--secondary); }

	.start-btn {
		width: 100%;
		font-size: 1.1rem;
		padding: 1rem;
	}

	.searching-view {
		text-align: center;
		padding-top: 5rem;
	}

	.loader {
		width: 60px;
		height: 60px;
		border: 4px solid var(--glass-border);
		border-top-color: var(--primary);
		border-radius: 50%;
		margin: 0 auto 2rem;
		animation: spin 1s linear infinite;
	}

	@keyframes spin {
		to { transform: rotate(360deg); }
	}

	.player-slots {
		display: flex;
		justify-content: center;
		gap: 2rem;
		margin-top: 3rem;
	}

	.player-slot {
		width: 120px;
		height: 120px;
		border-radius: 20px;
		background: var(--glass);
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		position: relative;
	}

	.player-slot img {
		width: 60px;
		height: 60px;
		border-radius: 50%;
		margin-bottom: 0.5rem;
	}

	.player-slot.empty .pulse {
		width: 40px;
		height: 40px;
		border-radius: 50%;
		background: var(--primary);
		opacity: 0.3;
		animation: pulse 1.5s infinite;
	}

	@keyframes pulse {
		0% { transform: scale(0.8); opacity: 0.3; }
		50% { transform: scale(1.2); opacity: 0.1; }
		100% { transform: scale(0.8); opacity: 0.3; }
	}

	.match-up {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 3rem;
		margin: 3rem 0;
	}

	.player {
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.player img {
		width: 100px;
		height: 100px;
		border-radius: 50%;
		border: 4px solid var(--primary);
		margin-bottom: 1rem;
	}

	.vs {
		font-size: 2.5rem;
		font-weight: 900;
		font-style: italic;
		color: var(--text-muted);
	}

	.countdown {
		font-size: 2rem;
		font-weight: 700;
		text-align: center;
	}

	.result-card {
		padding: 3rem;
		max-width: 400px;
		margin: 0 auto;
		text-align: center;
	}

	.final-scores {
		margin: 2rem 0;
		background: rgba(0,0,0,0.2);
		padding: 1.5rem;
		border-radius: 12px;
	}

	.score-row {
		display: flex;
		justify-content: space-between;
		margin: 0.5rem 0;
	}

	.score-row .val {
		font-weight: 700;
		font-size: 1.2rem;
	}

	.payout {
		font-size: 2.5rem;
		font-weight: 800;
		margin-bottom: 2rem;
	}

	.game-view {
		display: flex;
		justify-content: center;
		align-items: center;
	}
</style>
