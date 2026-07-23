<script>
	import { onMount } from 'svelte';
	import { auth } from '$lib/authStore';
	import { goto } from '$app/navigation';
	import GameIcon from '$lib/components/GameIcon.svelte';

	let user = $state(null);
	let activeTab = $state('lobby');

	const games = [
		{ id: 'cybersnake', title: 'Cyber Snake', desc: 'Navigate the grid, collect nodes, survive.', category: 'Arcade', image: 'snake', players: 124, entryFee: 5 },
		{ id: 'flappybird', title: 'Flappy Bird', desc: 'Classic avoidance mechanics. High stakes.', category: 'Skill', image: 'bird', players: 342, entryFee: 2 },
		{ id: 'gravityjump', title: 'Gravity Jump', desc: 'Defy physics. Reach the apex.', category: 'Action', image: 'jump', players: 89, entryFee: 10 },
		{ id: 'memorymatch', title: 'Memory Match', desc: 'Test your cognitive retention.', category: 'Puzzle', image: 'brain', players: 45, entryFee: 5 },
		{ id: 'speedracer', title: 'Speed Racer', desc: 'High speed reaction test.', category: 'Racing', image: 'car', players: 210, entryFee: 20 },
		{ id: 'starshooter', title: 'Star Shooter', desc: 'Precision aim and timing.', category: 'Action', image: 'star', players: 156, entryFee: 15 }
	];

	onMount(() => {
		const unsubscribe = auth.subscribe(val => {
			user = val;
		});
		return unsubscribe;
	});

	function play(gameId) {
		goto(`/play/${gameId}`);
	}
</script>

<svelte:head>
	<title>GameWay - P2P Skill Gaming</title>
</svelte:head>

<div class="min-h-screen bg-[#0B0F19] text-slate-200 selection:bg-cyan-500/30">
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
		
		<!-- Hero Section -->
		<div class="flex flex-col md:flex-row items-start md:items-end justify-between mb-16 gap-6">
			<div class="max-w-2xl">
				<h1 class="text-4xl sm:text-5xl md:text-6xl font-black tracking-tighter mb-4 text-white leading-tight">
					Skill-based stakes. <br class="hidden sm:block" />
					<span class="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400">Zero luck involved.</span>
				</h1>
				<p class="text-lg sm:text-xl text-slate-400 font-medium">
					Back your own abilities. Wager on classic arcade mechanics and take the prize pool.
				</p>
			</div>
			
			{#if !user}
				<div class="flex-shrink-0">
					<button onclick={() => goto('/register')} class="group relative px-6 py-3 font-bold text-slate-900 bg-cyan-400 hover:bg-cyan-300 transition-colors rounded-none outline outline-2 outline-offset-2 outline-transparent hover:outline-cyan-400/50">
						Start Playing
						<span class="absolute -bottom-1 -right-1 w-full h-full border-b-2 border-r-2 border-cyan-500 pointer-events-none group-hover:translate-x-1 group-hover:translate-y-1 transition-transform"></span>
					</button>
				</div>
			{/if}
		</div>

		<!-- Main Lobby Content -->
		<div class="mb-8 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-hide">
			<div class="flex gap-6 border-b border-slate-800 min-w-max">
				<button 
					class="pb-3 font-bold text-sm sm:text-base uppercase tracking-widest {activeTab === 'lobby' ? 'text-cyan-400 border-b-2 border-cyan-400' : 'text-slate-500 hover:text-slate-300'}"
					onclick={() => activeTab = 'lobby'}
				>
					Active Arena
				</button>
				<button 
					class="pb-3 font-bold text-sm sm:text-base uppercase tracking-widest {activeTab === 'challenges' ? 'text-cyan-400 border-b-2 border-cyan-400' : 'text-slate-500 hover:text-slate-300'}"
					onclick={() => activeTab = 'challenges'}
				>
					Open Challenges
				</button>
			</div>
		</div>

		{#if activeTab === 'lobby'}
			<!-- Asymmetric Grid -->
			<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
				{#each games as game, i}
					<!-- Make the first item span wider on large screens for an organic feel -->
					<div class="group flex flex-col bg-slate-900/50 border border-slate-800 hover:border-slate-600 transition-all {i === 0 ? 'lg:col-span-2 lg:flex-row' : ''}">
						
						<!-- Image/Icon Area -->
						<div class="bg-slate-950 flex items-center justify-center p-8 sm:p-12 border-b lg:border-b-0 {i === 0 ? 'lg:border-r lg:w-1/2' : ''} border-slate-800 relative overflow-hidden">
							<div class="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
							<GameIcon type={game.image} class="w-16 h-16 sm:w-24 sm:h-24 text-slate-700 group-hover:text-cyan-400 group-hover:scale-110 transition-all duration-300" />
						</div>

						<!-- Content Area -->
						<div class="p-6 sm:p-8 flex flex-col flex-1 justify-between {i === 0 ? 'lg:w-1/2' : ''}">
							<div>
								<div class="flex justify-between items-start mb-3">
									<h3 class="text-xl sm:text-2xl font-bold text-slate-100 group-hover:text-white transition-colors">{game.title}</h3>
									<span class="text-[10px] font-bold uppercase tracking-widest text-slate-500">{game.category}</span>
								</div>
								<p class="text-sm text-slate-400 mb-6">{game.desc}</p>
							</div>

							<div>
								<div class="flex justify-between items-center text-xs font-semibold tracking-wide text-slate-500 mb-4">
									<span class="flex items-center gap-1.5"><span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> {game.players} online</span>
									<span class="text-slate-300">Min Wager: <span class="text-emerald-400">${game.entryFee}</span></span>
								</div>
								
								<button 
									onclick={() => play(game.id)}
									class="w-full py-3 bg-slate-800 hover:bg-slate-700 text-cyan-400 font-bold text-sm tracking-widest uppercase transition-colors border border-slate-700 hover:border-cyan-500/50 flex items-center justify-center gap-2 cursor-pointer"
								>
									Enter Arena
									<svg class="w-4 h-4 opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
								</button>
							</div>
						</div>
					</div>
				{/each}
			</div>
		{:else}
			<div class="bg-slate-900/50 border border-slate-800 p-12 text-center flex flex-col items-center">
				<GameIcon type="sword" class="w-12 h-12 text-slate-600 mb-4" />
				<h3 class="text-lg font-bold text-slate-300 mb-2">No Active Challenges</h3>
				<p class="text-slate-500 max-w-sm mb-6 text-sm">You haven't been challenged by anyone yet. Head back to the Arena to start a match yourself.</p>
				<button onclick={() => activeTab = 'lobby'} class="text-cyan-400 hover:text-cyan-300 font-bold text-sm tracking-widest uppercase cursor-pointer">
					&larr; Return to Arena
				</button>
			</div>
		{/if}

	</div>
</div>

<style>
	:global(body) {
		background-color: #0B0F19;
		color: #e2e8f0; /* slate-200 */
	}
	
	/* Utility to hide scrollbar but keep functionality for the tabs on mobile */
	.scrollbar-hide::-webkit-scrollbar {
		display: none;
	}
	.scrollbar-hide {
		-ms-overflow-style: none;
		scrollbar-width: none;
	}
</style>
