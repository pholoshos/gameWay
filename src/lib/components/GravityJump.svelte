<script>
	import { onMount, onDestroy } from 'svelte';

	let { onGameOver } = $props();

	/** @type {HTMLCanvasElement} */
	let canvas;
	/** @type {CanvasRenderingContext2D} */
	let ctx;
	let animationFrame;
	let score = 0;

	const GRAVITY = 0.5;
	const JUMP_FORCE = -12;
	let player = { x: 50, y: 300, vy: 0, size: 30 };
	let platforms = [];
	let frameCount = 0;
	let scrollOffset = 0;

	function initPlatforms() {
		platforms = [];
		for (let i = 0; i < 6; i++) {
			platforms.push({
				x: i * 180,
				y: 400 + Math.random() * 100,
				width: 150,
				height: 20
			});
		}
	}

	function update() {
		player.vy += GRAVITY;
		player.y += player.vy;

		// Move world
		scrollOffset += 2;
		platforms.forEach(p => {
			p.x -= 2;
		});

		// Spawn new platforms
		if (platforms[platforms.length - 1].x < canvas.width) {
			platforms.push({
				x: platforms[platforms.length - 1].x + 180 + Math.random() * 50,
				y: 350 + Math.random() * 150,
				width: 150,
				height: 20
			});
		}

		// Collision
		let onPlatform = false;
		platforms.forEach(p => {
			if (
				player.x < p.x + p.width &&
				player.x + player.size > p.x &&
				player.y + player.size > p.y &&
				player.y + player.size < p.y + p.height + player.vy &&
				player.vy > 0
			) {
				player.y = p.y - player.size;
				player.vy = 0;
				onPlatform = true;
			}
		});

		// Cleanup platforms
		platforms = platforms.filter(p => p.x + p.width > -50);

		// Death
		if (player.y > canvas.height) {
			endGame();
		}

		score = Math.floor(scrollOffset / 10);
		frameCount++;
	}

	function draw() {
		ctx.clearRect(0, 0, canvas.width, canvas.height);

		// Background
		ctx.fillStyle = '#0a0a0c';
		ctx.fillRect(0, 0, canvas.width, canvas.height);

		// Platforms
		ctx.fillStyle = '#10b981';
		ctx.shadowBlur = 10;
		ctx.shadowColor = '#10b981';
		platforms.forEach(p => {
			ctx.fillRect(p.x, p.y, p.width, p.height);
		});

		// Player
		ctx.fillStyle = '#7c3aed';
		ctx.shadowBlur = 20;
		ctx.shadowColor = '#7c3aed';
		ctx.fillRect(player.x, player.y, player.size, player.size);

		// UI
		ctx.shadowBlur = 0;
		ctx.fillStyle = 'white';
		ctx.font = 'bold 24px Outfit';
		ctx.fillText(`SCORE: ${score}`, 20, 40);
	}

	function handleJump() {
		if (player.vy === 0) {
			player.vy = JUMP_FORCE;
		}
	}

	function loop() {
		update();
		draw();
		animationFrame = requestAnimationFrame(loop);
	}

	function endGame() {
		onGameOver(score);
	}

	onMount(() => {
		ctx = canvas.getContext('2d');
		initPlatforms();
		loop();
		window.addEventListener('keydown', (e) => {
			if (e.code === 'Space' || e.code === 'ArrowUp') handleJump();
		});
		canvas.addEventListener('touchstart', (e) => {
			e.preventDefault();
			handleJump();
		});
	});

	onDestroy(() => {
		if (animationFrame) cancelAnimationFrame(animationFrame);
	});
</script>

<div class="gravity-jump-container glass-card overflow-hidden border-4 border-white/5 bg-[#0a0a0c] w-full max-w-[600px] aspect-square mx-auto relative">
	<canvas bind:this={canvas} width="600" height="600" class="w-full h-full object-contain"></canvas>
	<div class="absolute bottom-4 left-0 w-full text-center opacity-30 text-[10px] uppercase tracking-widest">
		Space or Tap to Jump
	</div>
</div>

<style>
	.gravity-jump-container {
		width: 600px;
		height: 600px;
		margin: 0 auto;
		position: relative;
	}
	canvas {
		display: block;
	}
</style>
