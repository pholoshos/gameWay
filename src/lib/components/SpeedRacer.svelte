<script>
	import { onMount, onDestroy } from 'svelte';

	let { onGameOver, gameState = 'playing' } = $props();

	/** @type {HTMLCanvasElement} */
	let canvas;
	/** @type {CanvasRenderingContext2D} */
	let ctx;
	let animationFrame;
	let score = 0;

	let car = { x: 175, y: 500, width: 50, height: 80 };
	let obstacles = [];
	let frameCount = 0;
	let speed = 3;

	function update() {
		if (gameState !== 'playing') return;

		frameCount++;
		if (frameCount % 60 === 0) {
			speed += 0.1;
		}

		// Spawn obstacles
		if (frameCount % 70 === 0) {
			const x = Math.random() * (canvas.width - 50);
			obstacles.push({ x, y: -100, width: 50, height: 50, color: '#f43f5e' });
		}

		// Move obstacles
		obstacles.forEach(obs => {
			obs.y += speed;
		});

		// Collision Detection
		obstacles.forEach(obs => {
			if (
				car.x < obs.x + obs.width &&
				car.x + car.width > obs.x &&
				car.y < obs.y + obs.height &&
				car.y + car.height > obs.y
			) {
				endGame();
			}
		});

		// Score
		obstacles.forEach(obs => {
			if (!obs.passed && obs.y > car.y + car.height) {
				score += 10;
				obs.passed = true;
			}
		});

		// Remove off-screen
		obstacles = obstacles.filter(obs => obs.y < canvas.height);
	}

	function draw() {
		ctx.clearRect(0, 0, canvas.width, canvas.height);

		// Road
		ctx.fillStyle = '#1e1e2e';
		ctx.fillRect(0, 0, canvas.width, canvas.height);
		
		// Road Lines
		ctx.strokeStyle = 'rgba(255,255,255,0.1)';
		ctx.setLineDash([20, 20]);
		ctx.lineDashOffset = -frameCount * speed;
		ctx.beginPath();
		ctx.moveTo(canvas.width/2, 0);
		ctx.lineTo(canvas.width/2, canvas.height);
		ctx.stroke();
		ctx.setLineDash([]);

		// Car
		ctx.fillStyle = '#7c3aed';
		ctx.shadowBlur = 15;
		ctx.shadowColor = '#7c3aed';
		ctx.fillRect(car.x, car.y, car.width, car.height);
		// Car headlights
		ctx.fillStyle = 'rgba(255,255,255,0.8)';
		ctx.fillRect(car.x + 5, car.y, 10, 5);
		ctx.fillRect(car.x + car.width - 15, car.y, 10, 5);

		// Obstacles
		obstacles.forEach(obs => {
			ctx.fillStyle = obs.color;
			ctx.shadowBlur = 10;
			ctx.shadowColor = obs.color;
			ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
		});

		// Score
		ctx.shadowBlur = 0;
		ctx.fillStyle = 'white';
		ctx.font = 'bold 24px Outfit';
		ctx.textAlign = 'left';
		ctx.fillText(`SCORE: ${score}`, 20, 40);
	}

	function loop() {
		update();
		draw();
		animationFrame = requestAnimationFrame(loop);
	}

	function endGame() {
		onGameOver(score);
	}

	function handleInput(e) {
		const step = 25;
		if (e.key === 'ArrowLeft') car.x = Math.max(0, car.x - step);
		if (e.key === 'ArrowRight') car.x = Math.min(canvas.width - car.width, car.x + step);
	}

	onMount(() => {
		ctx = canvas.getContext('2d');
		loop();
		window.addEventListener('keydown', handleInput);
	});

	onDestroy(() => {
		if (animationFrame) cancelAnimationFrame(animationFrame);
		window.removeEventListener('keydown', handleInput);
	});
</script>

<div class="speed-racer-container glass-card overflow-hidden border-4 border-white/5 w-full max-w-[400px] aspect-[2/3] mx-auto relative">
	<canvas bind:this={canvas} width="400" height="600" class="w-full h-full object-contain"></canvas>
	<div class="controls absolute bottom-4 left-0 w-full flex justify-center gap-4 px-4 opacity-50">
		<div class="px-3 py-1 bg-white/10 rounded text-[10px]">Use ← → Arrows to Drive</div>
	</div>
</div>

<style>
	.speed-racer-container {
		width: 400px;
		height: 600px;
		margin: 0 auto;
		position: relative;
	}
	canvas {
		display: block;
	}
</style>
