<script>
	import { onMount } from 'svelte';

	let { onGameOver } = $props();

	let cards = $state([]);
	let flippedCards = $state([]);
	let matchedCards = $state([]);
	let moves = $state(0);
	let score = $state(0);
	let startTime = $state(Date.now());
	let timeLeft = $state(90);

	const symbols = ['🎮', '🕹️', '👾', '🚀', '🌌', '🌠', '🛸', '💎'];

	function initGame() {
		const deck = [...symbols, ...symbols]
			.sort(() => Math.random() - 0.5)
			.map((symbol, index) => ({ id: index, symbol, isFlipped: false }));
		cards = deck;
		startTime = Date.now();
	}

	function handleCardClick(card) {
		if (flippedCards.length === 2 || card.isFlipped || matchedCards.includes(card.id)) return;

		card.isFlipped = true;
		flippedCards = [...flippedCards, card];

		if (flippedCards.length === 2) {
			moves++;
			if (flippedCards[0].symbol === flippedCards[1].symbol) {
				matchedCards = [...matchedCards, flippedCards[0].id, flippedCards[1].id];
				flippedCards = [];
				score += 10;
				if (matchedCards.length === cards.length) {
					endGame();
				}
			} else {
				setTimeout(() => {
					flippedCards[0].isFlipped = false;
					flippedCards[1].isFlipped = false;
					flippedCards = [];
				}, 1000);
			}
		}
	}

	function endGame() {
		// Calculate final score based on moves and time
		const timeBonus = Math.max(0, timeLeft * 2);
		const movePenalty = moves * 2;
		const finalScore = Math.max(10, score + timeBonus - movePenalty);
		onGameOver(finalScore);
	}

	onMount(() => {
		initGame();
		const interval = setInterval(() => {
			timeLeft--;
			if (timeLeft <= 0) {
				clearInterval(interval);
				endGame();
			}
		}, 1000);
		return () => clearInterval(interval);
	});
</script>

<div class="memory-game glass-card p-4 sm:p-8 w-full max-w-lg mx-auto rounded-3xl">
	<div class="game-header flex justify-between mb-8">
		<div class="stat">
			<span class="block text-xs uppercase text-slate-500">Moves</span>
			<span class="text-xl font-bold">{moves}</span>
		</div>
		<div class="stat text-center">
			<span class="block text-xs uppercase text-slate-500">Time</span>
			<span class="text-xl font-bold {timeLeft < 10 ? 'text-rose-500' : ''}">{timeLeft}s</span>
		</div>
		<div class="stat text-right">
			<span class="block text-xs uppercase text-slate-500">Score</span>
			<span class="text-xl font-bold text-emerald-400">{score}</span>
		</div>
	</div>

	<div class="grid grid-cols-4 gap-4">
		{#each cards as card}
			<button 
				class="card-slot aspect-square bg-white/5 rounded-xl flex items-center justify-center text-3xl transition-all duration-300 transform {card.isFlipped ? 'rotate-y-180 bg-violet-500/20' : 'hover:bg-white/10'}"
				onclick={() => handleCardClick(card)}
			>
				{#if card.isFlipped || matchedCards.includes(card.id)}
					<span class="animate-fade-in">{card.symbol}</span>
				{:else}
					<span class="text-violet-500/30 font-black">?</span>
				{/if}
			</button>
		{/each}
	</div>
</div>

<style>
	.card-slot {
		border: 1px solid rgba(255, 255, 255, 0.05);
		box-shadow: inset 0 0 10px rgba(0, 0, 0, 0.2);
	}
	.rotate-y-180 {
		/* transform: rotateY(180deg); */
	}
</style>
