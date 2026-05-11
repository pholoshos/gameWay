<script>
	import { onMount } from 'svelte';
	import { auth } from '$lib/authStore';
	import { goto } from '$app/navigation';
	import FlappyBird from './FlappyBird.svelte';
	import MemoryMatch from './MemoryMatch.svelte';
	import SpeedRacer from './SpeedRacer.svelte';
	import CyberSnake from './CyberSnake.svelte';
	import StarShooter from './StarShooter.svelte';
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
	let players = $state([]);
	let timer = $state(0);
	let entryFee = $state(10);
	let prizePool = $state(18);
	let currentScore = $state(0);
	let opponentScore = $state(0);
	let winner = $state(null);

	const games = [
		{ id: 'flappy', name: 'Flappy Challenge', icon: 'flappy', fee: 10, prize: 18, desc: 'Highest score wins!' },
		{ id: 'memory', name: 'Memory Match', icon: 'memory', fee: 15, prize: 27, desc: 'Match pairs fast!' },
		{ id: 'speed', name: 'Speed Racer', icon: 'speed', fee: 12, prize: 22, desc: 'Dodge the blocks!' },
		{ id: 'snake', name: 'Cyber Snake', icon: 'snake', fee: 8, prize: 14, desc: 'Grow your empire.' },
		{ id: 'stars', name: 'Star Shooter', icon: 'stars', fee: 20, prize: 35, desc: 'Defend the galaxy!' }
	];

	const avatars = [
		'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
		'https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka',
		'https://api.dicebear.com/7.x/avataaars/svg?seed=Milo'
	];

	function startSearch() {
		lobbyState = 'searching';
		players = [{ name: 'You', avatar: avatars[0], score: 0 }];
		
		// Simulate finding an opponent
		setTimeout(() => {
			players = [
				...players,
				{ name: 'DarkKnight99', avatar: avatars[1], score: 0 }
			];
			lobbyState = 'waiting';
			startCountdown();
		}, 2000);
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
			auth.updateBalance(user.balance + prizePool);
		} else if (currentScore < opponentScore) {
			winner = 'DarkKnight99';
			auth.updateBalance(user.balance - entryFee);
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

<div class="lobby-wrapper max-w-6xl mx-auto p-8 w-full">
	<header class="lobby-header flex justify-between items-center mb-12">
		<div class="logo text-3xl font-extrabold tracking-tight">game<span class="gradient-text">Way</span></div>
		<div class="flex items-center gap-6">
			<div class="user-profile flex items-center gap-3">
				<img src={user?.avatar} alt="" class="w-10 h-10 rounded-full border border-white/20" />
				<span class="font-bold text-sm hidden md:block">{user?.username}</span>
			</div>
			<div class="wallet glass-card px-6 py-2 flex items-center gap-4 rounded-2xl">
				<span class="wallet-label text-sm text-slate-400 font-medium">Balance:</span>
				<span class="wallet-amount text-emerald-400 font-bold text-xl">${user?.balance || 0}</span>
			</div>
			<button class="btn-secondary px-4 py-2 text-xs" onclick={() => auth.logout()}>Logout</button>
		</div>
	</header>

	<main class="lobby-content">
		{#if lobbyState === 'menu'}
			<div class="menu-view animate-fade-in flex justify-center">
				<div class="hero-card glass-card p-12 text-center max-w-md w-full border border-white/10 rounded-[2rem] shadow-2xl">
					<h2 class="text-4xl font-bold mb-4">Select Game</h2>
					<p class="text-slate-400 mb-8">Skill-based wagering. Choose your arena.</p>
					
					<div class="game-selector grid grid-cols-1 gap-4 mb-8">
						{#each games as game}
							<button 
								class="game-option p-4 rounded-2xl border transition-all flex items-center gap-4 {selectedGame === game.id ? 'border-violet-500 bg-violet-500/10 shadow-[0_0_15px_rgba(124,58,237,0.2)]' : 'border-white/5 bg-white/5 hover:border-white/20'}"
								onclick={() => {
									selectedGame = game.id;
									entryFee = game.fee;
									prizePool = game.prize;
								}}
							>
								<div class="game-icon-wrapper w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center text-violet-400">
									<GameIcon type={game.icon} class="w-6 h-6" />
								</div>
								<div class="game-info text-left">
									<div class="font-bold">{game.name}</div>
									<div class="text-xs text-slate-500">{game.desc}</div>
								</div>
								<div class="game-price ml-auto text-right">
									<div class="text-xs uppercase text-slate-500">Fee</div>
									<div class="font-bold text-violet-400">${game.fee}</div>
								</div>
							</button>
						{/each}
					</div>

					<button class="btn-primary w-full py-4 rounded-xl text-lg font-bold shadow-[0_0_20px_rgba(124,58,237,0.4)] mb-6" onclick={startSearch}>
						Find Challenge
					</button>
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
						{#if winner === 'You'}
							<span class="text-emerald-400">+${prizePool}</span>
						{:else if winner === 'Draw'}
							<span class="text-slate-400">Refunded</span>
						{:else}
							<span class="text-rose-400">-${entryFee}</span>
						{/if}
					</div>
					<button class="btn-primary w-full py-4 rounded-xl font-bold" onclick={backToMenu}>Continue</button>
				</div>
			</div>
		{/if}
	</main>
</div>

<style>
	.lobby-wrapper {
		max-width: 1200px;
		margin: 0 auto;
		padding: 2rem;
		width: 100%;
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
		max-width: 500px;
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
