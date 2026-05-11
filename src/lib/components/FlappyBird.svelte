<script>
	import { onMount, onDestroy } from 'svelte';

	let { onGameOver, gameState = 'waiting' } = $props();

	/** @type {HTMLCanvasElement} */
	let canvas;
	/** @type {CanvasRenderingContext2D} */
	let ctx;
	let animationFrame;
	let score = 0;

	// Game Constants
	const GRAVITY = 0.25;
	const JUMP = -4.5;
	const PIPE_SPEED = 1.8;
	const PIPE_SPAWN_RATE = 100; // frames
	const BIRD_SIZE = 30;

	let bird = { x: 50, y: 150, velocity: 0 };
	let pipes = [];
	let frameCount = 0;

	function resetGame() {
		bird = { x: 50, y: 150, velocity: 0 };
		pipes = [];
		score = 0;
		frameCount = 0;
	}

	function handleJump() {
		if (gameState === 'playing') {
			bird.velocity = JUMP;
		}
	}

	function update() {
		if (gameState !== 'playing') return;

		// Bird Physics
		bird.velocity += GRAVITY;
		bird.y += bird.velocity;

		// Spawn Pipes
		if (frameCount % PIPE_SPAWN_RATE === 0) {
			const gap = 200;
			const minHeight = 50;
			const maxHeight = canvas.height - gap - minHeight;
			const height = Math.floor(Math.random() * (maxHeight - minHeight + 1) + minHeight);
			pipes.push({ x: canvas.width, height, gap });
		}

		// Update Pipes
		pipes.forEach(pipe => {
			pipe.x -= PIPE_SPEED;
		});

		// Collision Detection
		if (bird.y + BIRD_SIZE > canvas.height || bird.y < 0) {
			endGame();
		}

		pipes.forEach(pipe => {
			if (
				bird.x + BIRD_SIZE > pipe.x &&
				bird.x < pipe.x + 50 &&
				(bird.y < pipe.height || bird.y + BIRD_SIZE > pipe.height + pipe.gap)
			) {
				endGame();
			}

			// Scoring
			if (!pipe.passed && bird.x > pipe.x + 50) {
				score++;
				pipe.passed = true;
			}
		});

		// Remove Off-screen Pipes
		pipes = pipes.filter(pipe => pipe.x > -50);

		frameCount++;
	}

	function draw() {
		ctx.clearRect(0, 0, canvas.width, canvas.height);

		// Background Gradient
		const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
		grad.addColorStop(0, '#1e1e2e');
		grad.addColorStop(1, '#0a0a0c');
		ctx.fillStyle = grad;
		ctx.fillRect(0, 0, canvas.width, canvas.height);

		// Draw Pipes
		pipes.forEach(pipe => {
			ctx.fillStyle = '#10b981';
			// Top pipe
			ctx.fillRect(pipe.x, 0, 50, pipe.height);
			// Bottom pipe
			ctx.fillRect(pipe.x, pipe.height + pipe.gap, 50, canvas.height - pipe.height - pipe.gap);
			
			// Pipe caps (glow effect)
			ctx.shadowBlur = 15;
			ctx.shadowColor = '#10b981';
			ctx.strokeRect(pipe.x, 0, 50, pipe.height);
			ctx.strokeRect(pipe.x, pipe.height + pipe.gap, 50, canvas.height - pipe.height - pipe.gap);
			ctx.shadowBlur = 0;
		});

		// Draw Bird
		ctx.save();
		ctx.translate(bird.x + BIRD_SIZE/2, bird.y + BIRD_SIZE/2);
		ctx.rotate(Math.min(Math.PI/4, bird.velocity * 0.1));
		
		// Bird Body (Neon Circle for now)
		ctx.fillStyle = '#7c3aed';
		ctx.shadowBlur = 20;
		ctx.shadowColor = '#7c3aed';
		ctx.beginPath();
		ctx.arc(0, 0, BIRD_SIZE/2, 0, Math.PI * 2);
		ctx.fill();
		ctx.restore();

		// Draw Score
		ctx.fillStyle = 'white';
		ctx.font = 'bold 32px Outfit';
		ctx.textAlign = 'center';
		ctx.fillText(score, canvas.width / 2, 60);

		if (gameState === 'waiting') {
			ctx.fillStyle = 'rgba(0,0,0,0.5)';
			ctx.fillRect(0, 0, canvas.width, canvas.height);
			ctx.fillStyle = 'white';
			ctx.font = '24px Outfit';
			ctx.fillText('Waiting for Opponent...', canvas.width/2, canvas.height/2);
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
		loop();
		window.addEventListener('keydown', (e) => {
			if (e.code === 'Space') handleJump();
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

<div class="game-container glass-card w-full max-w-[400px] aspect-[2/3] mx-auto overflow-hidden relative border-4 border-white/5">
	<canvas bind:this={canvas} width="400" height="600" class="w-full h-full object-contain"></canvas>
</div>

<style>
	.game-container {
		width: 400px;
		height: 600px;
		margin: 0 auto;
		overflow: hidden;
		position: relative;
		border: 4px solid var(--glass-border);
	}
	canvas {
		display: block;
	}
</style>
