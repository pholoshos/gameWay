<script>
	import Lobby from '$lib/components/Lobby.svelte';
</script>

<svelte:head>
	<title>gameWay | Skill-Based Gaming Platform</title>
	<meta name="description" content="Challenge other players, play skill-based games like Flappy Bird, and win real money on gameWay." />
</svelte:head>

<div class="page-container">
	<Lobby />
</div>

<style>
	.page-container {
		display: flex;
		flex-direction: column;
		align-items: center;
		width: 100%;
	}
</style>
