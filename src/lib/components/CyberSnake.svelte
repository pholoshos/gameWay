<script>
	import { onMount, onDestroy } from 'svelte';

	let { onGameOver } = $props();

	/** @type {HTMLCanvasElement} */
	let canvas;
	/** @type {CanvasRenderingContext2D} */
	let ctx;
	let animationFrame;
	let score = 0;

	const GRID_SIZE = 20;
	let snake = [{ x: 10, y: 10 }];
	let food = { x: 15, y: 15 };
	let dx = 1;
	let dy = 0;
	let frameCount = 0;
	let speed = 10; // frames per move (higher is slower)

	function update() {
		frameCount++;
		if (frameCount % speed !== 0) return;

		const head = { x: snake[0].x + dx, y: snake[0].y + dy };

		// Wall Collision
		if (head.x < 0 || head.x >= canvas.width / GRID_SIZE || head.y < 0 || head.y >= canvas.height / GRID_SIZE) {
			endGame();
			return;
		}

		// Self Collision
		if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
			endGame();
			return;
		}

		snake.unshift(head);

		// Food Collision
		if (head.x === food.x && head.y === food.y) {
			score += 10;
			spawnFood();
			if (score % 50 === 0 && speed > 2) speed--;
		} else {
			snake.pop();
		}
	}

	function spawnFood() {
		food = {
			x: Math.floor(Math.random() * (canvas.width / GRID_SIZE)),
			y: Math.floor(Math.random() * (canvas.height / GRID_SIZE))
		};
	}

	function draw() {
		ctx.clearRect(0, 0, canvas.width, canvas.height);

		// Background Grid
		ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
		for (let i = 0; i < canvas.width; i += GRID_SIZE) {
			ctx.beginPath();
			ctx.moveTo(i, 0);
			ctx.lineTo(i, canvas.height);
			ctx.stroke();
		}
		for (let i = 0; i < canvas.height; i += GRID_SIZE) {
			ctx.beginPath();
			ctx.moveTo(0, i);
			ctx.lineTo(canvas.width, i);
			ctx.stroke();
		}

		// Draw Food
		ctx.fillStyle = '#f43f5e';
		ctx.shadowBlur = 15;
		ctx.shadowColor = '#f43f5e';
		ctx.beginPath();
		ctx.arc(food.x * GRID_SIZE + GRID_SIZE / 2, food.y * GRID_SIZE + GRID_SIZE / 2, GRID_SIZE / 3, 0, Math.PI * 2);
		ctx.fill();

		// Draw Snake
		snake.forEach((segment, index) => {
			ctx.fillStyle = index === 0 ? '#10b981' : '#7c3aed';
			ctx.shadowBlur = index === 0 ? 20 : 10;
			ctx.shadowColor = index === 0 ? '#10b981' : '#7c3aed';
			ctx.fillRect(segment.x * GRID_SIZE + 2, segment.y * GRID_SIZE + 2, GRID_SIZE - 4, GRID_SIZE - 4);
		});

		// Score
		ctx.shadowBlur = 0;
		ctx.fillStyle = 'white';
		ctx.font = 'bold 20px Outfit';
		ctx.textAlign = 'left';
		ctx.fillText(`SCORE: ${score}`, 15, 30);
	}

	function loop() {
		update();
		draw();
		animationFrame = requestAnimationFrame(loop);
	}

	function endGame() {
		onGameOver(score);
	}

	function handleKeydown(e) {
		if (e.key === 'ArrowUp' && dy === 0) { dx = 0; dy = -1; }
		if (e.key === 'ArrowDown' && dy === 0) { dx = 0; dy = 1; }
		if (e.key === 'ArrowLeft' && dx === 0) { dx = -1; dy = 0; }
		if (e.key === 'ArrowRight' && dx === 0) { dx = 1; dy = 0; }
	}

	onMount(() => {
		ctx = canvas.getContext('2d');
		loop();
		window.addEventListener('keydown', handleKeydown);
	});

	onDestroy(() => {
		if (animationFrame) cancelAnimationFrame(animationFrame);
		window.removeEventListener('keydown', handleKeydown);
	});
</script>

<div class="cyber-snake-container glass-card overflow-hidden border-4 border-white/5 w-full max-w-[400px] aspect-square mx-auto relative bg-[#0a0a0c]">
	<canvas bind:this={canvas} width="400" height="400" class="w-full h-full object-contain"></canvas>
	<div class="absolute bottom-4 left-0 w-full text-center opacity-30 text-[10px] uppercase tracking-widest">
		Use Arrows to Navigate
	</div>
</div>

<style>
	.cyber-snake-container {
		width: 400px;
		height: 400px;
		margin: 0 auto;
		position: relative;
		background: #0a0a0c;
	}
	canvas {
		display: block;
	}
</style>
