<script>
	let { type, class: className = '' } = $props();

	const icons = {
		flappy: `
			<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" fill="currentColor"/>
		`,
		memory: `
			<path d="M21 16.5C21 16.88 20.79 17.21 20.47 17.38L12.57 21.82C12.41 21.94 12.21 22 12 22C11.79 22 11.59 21.94 11.43 21.82L3.53 17.38C3.21 17.21 3 16.88 3 16.5V7.5C3 7.12 3.21 6.79 3.53 6.62L11.43 2.18C11.59 2.06 11.79 2 12 2C12.21 2 12.41 2.06 12.57 2.18L20.47 6.62C20.79 6.79 21 7.12 21 7.5V16.5Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
			<path d="M7.5 10.5L12 13L16.5 10.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
			<path d="M12 22V13" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
		`,
		speed: `
			<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" fill="currentColor"/>
		`,
		snake: `
			<path d="M7 21c-1.1 0-2-.9-2-2V7c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H7zM7 7v12h10V7H7z" fill="currentColor" opacity="0.3"/>
			<path d="M12 12h3v3h-3v-3zm-3 0h3v3H9v-3zm0-3h3v3H9V9zm3 0h3v3h-3V9z" fill="currentColor"/>
		`,
		stars: `
			<path d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71z" fill="currentColor"/>
		`
	};
</script>

<svg 
	xmlns="http://www.w3.org/2000/svg" 
	viewBox="0 0 24 24" 
	class={className}
	width="24" 
	height="24"
>
	{@html icons[type] || ''}
</svg>
