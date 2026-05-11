<script>
	import { onMount, onDestroy } from 'svelte';

	let { onGameOver } = $props();

	let playerX = $state(200);
	let score = $state(0);
	let enemies = $state([]);
	let bullets = $state([]);
	let frameId;

	function spawnEnemy() {
		if (Math.random() < 0.015) {
			enemies.push({
				id: Math.random(),
				x: Math.random() * 360 + 20,
				y: -50,
				speed: 2 + Math.random() * 3
			});
		}
	}

	function update() {
		spawnEnemy();

		// Update bullets
		bullets = bullets.map(b => ({ ...b, y: b.y - 10 })).filter(b => b.y > -20);

		// Update enemies
		enemies = enemies.map(e => ({ ...e, y: e.y + e.speed }));

		// Collision: Bullet vs Enemy
		enemies.forEach((enemy, eIdx) => {
			bullets.forEach((bullet, bIdx) => {
				const dist = Math.hypot(enemy.x - bullet.x, enemy.y - bullet.y);
				if (dist < 25) {
					enemies.splice(eIdx, 1);
					bullets.splice(bIdx, 1);
					score += 20;
				}
			});
		});

		// Collision: Player vs Enemy
		enemies.forEach(enemy => {
			const dist = Math.hypot(enemy.x - playerX, enemy.y - 550);
			if (dist < 40 || enemy.y > 600) {
				endGame();
			}
		});

		frameId = requestAnimationFrame(update);
	}

	function endGame() {
		cancelAnimationFrame(frameId);
		onGameOver(score);
	}

	function handleKeydown(e) {
		if (e.key === 'ArrowLeft') playerX = Math.max(30, playerX - 20);
		if (e.key === 'ArrowRight') playerX = Math.min(370, playerX + 20);
		if (e.key === ' ' || e.key === 'ArrowUp') {
			bullets.push({ x: playerX, y: 530 });
		}
	}

	onMount(() => {
		update();
		window.addEventListener('keydown', handleKeydown);
	});

	onDestroy(() => {
		cancelAnimationFrame(frameId);
		window.removeEventListener('keydown', handleKeydown);
	});
</script>

<div class="star-shooter-container glass-card overflow-hidden border-4 border-white/5 bg-[#0a0a0c] w-full max-w-[400px] aspect-[2/3] mx-auto relative">
	<svg width="400" height="600" viewBox="0 0 400 600" class="w-full h-full">
		<!-- Stars -->
		{#each Array(20) as _, i}
			<circle cx={(i * 137) % 400} cy={(i * 223 + score) % 600} r="1" fill="white" opacity="0.3" />
		{/each}

		<!-- Bullets -->
		{#each bullets as bullet}
			<rect x={bullet.x - 2} y={bullet.y} width="4" height="15" fill="#fde047">
				<animate attributeName="opacity" values="1;0.5;1" dur="0.2s" repeatCount="indefinite" />
			</rect>
		{/each}

		<!-- Enemies -->
		{#each enemies as enemy (enemy.id)}
			<g transform="translate({enemy.x}, {enemy.y})">
				<path d="M-15,-15 L15,-15 L0,15 Z" fill="#f43f5e" filter="drop-shadow(0 0 5px #f43f5e)" />
				<circle cx="0" cy="-5" r="3" fill="white" opacity="0.8" />
			</g>
		{/each}

		<!-- Player -->
		<g transform="translate({playerX}, 550)">
			<path d="M-20,20 L20,20 L0,-20 Z" fill="#7c3aed" filter="drop-shadow(0 0 10px #7c3aed)" />
			<rect x="-5" y="10" width="10" height="15" fill="#10b981" />
		</g>

		<!-- UI -->
		<text x="20" y="40" fill="white" font-family="Outfit" font-weight="bold" font-size="20">SCORE: {score}</text>
	</svg>
	
	<div class="absolute bottom-4 right-4 text-[10px] uppercase tracking-widest opacity-30 text-white">
		Arrows to move • Space to shoot
	</div>
</div>

<style>
	.star-shooter-container {
		width: 400px;
		height: 600px;
		margin: 0 auto;
		position: relative;
	}
	svg {
		display: block;
	}
</style>
