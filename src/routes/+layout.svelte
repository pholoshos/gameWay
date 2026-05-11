<script>
	import '../app.css';
	let { children } = $props();
</script>

<div class="app-container">
	<div class="floating-blob" style="top: 10%; left: 10%;"></div>
	<div class="floating-blob" style="bottom: 10%; right: 10%; background: var(--secondary);"></div>
	{@render children()}
</div>

<style>
	.app-container {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
	}
</style>
