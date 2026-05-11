<script>
	import { onMount, onDestroy } from 'svelte';

	let { onGameOver } = $props();

	let score = $state(0);
	let timeLeft = $state(45);
	let targetColor = $state('');
	let options = $state([]);
	let timer;

	const colors = [
		{ name: 'Violet', value: '#7c3aed' },
		{ name: 'Emerald', value: '#10b981' },
		{ name: 'Rose', value: '#f43f5e' },
		{ name: 'Amber', value: '#f59e0b' },
		{ name: 'Sky', value: '#0ea5e9' }
	];

	function generateRound() {
		const correct = colors[Math.floor(Math.random() * colors.length)];
		targetColor = correct.name;
		
		// Shuffle colors for options
		options = [...colors].sort(() => Math.random() - 0.5);
	}

	function handleChoice(color) {
		if (color.name === targetColor) {
			score += 10;
			generateRound();
		} else {
			score = Math.max(0, score - 5);
			generateRound();
		}
	}

	function endGame() {
		clearInterval(timer);
		onGameOver(score);
	}

	onMount(() => {
		generateRound();
		timer = setInterval(() => {
			timeLeft--;
			if (timeLeft <= 0) endGame();
		}, 1000);
	});

	onDestroy(() => clearInterval(timer));
</script>

<div class="color-match-container glass-card p-6 sm:p-12 text-center max-w-lg w-full mx-auto border border-white/10 rounded-[2rem] sm:rounded-[2.5rem] shadow-2xl">
	<div class="flex justify-between mb-8 opacity-50 text-xs uppercase tracking-widest font-bold">
		<span>Time: {timeLeft}s</span>
		<span>Score: {score}</span>
	</div>

	<h2 class="text-slate-500 text-[10px] sm:text-sm uppercase tracking-[0.3em] mb-4">Click the color named:</h2>
	<h1 class="text-3xl sm:text-5xl font-black mb-8 sm:mb-12 tracking-tight">{targetColor}</h1>

	<div class="grid grid-cols-2 gap-6">
		{#each options as color}
			<button 
				class="h-24 rounded-2xl transition-all hover:scale-105 active:scale-95 shadow-lg border border-white/10"
				style="background-color: {color.value}"
				onclick={() => handleChoice(color)}
				aria-label={color.name}
			></button>
		{/each}
	</div>
</div>

<style>
	.color-match-container {
		background: rgba(255, 255, 255, 0.03);
		backdrop-filter: blur(20px);
	}
</style>
