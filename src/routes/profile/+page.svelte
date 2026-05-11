<script>
	import { auth } from '$lib/authStore';
	let user = $state(null);
	let isEditing = $state(false);
	
	// Temporary edit values
	let editUsername = $state('');
	let editAvatar = $state('');

	$effect(() => {
		const unsubscribe = auth.subscribe(v => {
			user = v;
			if (user && !isEditing) {
				editUsername = user.username;
				editAvatar = user.avatar;
			}
		});
		return unsubscribe;
	});

	const avatarSeeds = ['Felix', 'Milo', 'Luna', 'Oliver', 'Bella', 'Leo', 'Misty', 'Jasper'];
	const avatarOptions = avatarSeeds.map(seed => `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}`);

	function saveProfile() {
		auth.updateProfile(editUsername, editAvatar);
		isEditing = false;
	}

	const stats = [
		{ label: 'Total Games', value: '142' },
		{ label: 'Win Rate', value: '68%' },
		{ label: 'Total Earnings', value: '$1,240' },
		{ label: 'Rank', value: 'Elite' }
	];

	const gameHistory = [
		{ game: 'Star Shooter', result: 'Won', prize: '+$35', date: '2h ago', color: 'emerald' },
		{ game: 'Cyber Snake', result: 'Lost', prize: '-$8', date: '5h ago', color: 'rose' },
		{ game: 'Flappy Challenge', result: 'Won', prize: '+$18', date: 'Yesterday', color: 'emerald' },
		{ game: 'Speed Racer', result: 'Won', prize: '+$22', date: 'Yesterday', color: 'emerald' }
	];
</script>

<svelte:head>
	<title>Profile | gameWay</title>
</svelte:head>

<div class="profile-page p-8 max-w-5xl mx-auto w-full animate-fade-in">
	<div class="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-12">
		<!-- User Info Sidebar -->
		<div class="lg:col-span-1 space-y-8">
			<div class="glass-card p-10 text-center border border-white/10 rounded-[3rem] shadow-2xl relative overflow-hidden">
				{#if isEditing}
					<div class="edit-mode space-y-6">
						<h3 class="text-xl font-black mb-4">Edit Profile</h3>
						
						<div class="avatar-selection space-y-4">
							<label class="block text-xs uppercase text-slate-500 font-bold">Select Avatar</label>
							<div class="grid grid-cols-4 gap-2">
								{#each avatarOptions as avatar}
									<button 
										class="p-1 rounded-full border-2 transition-all {editAvatar === avatar ? 'border-violet-500 bg-violet-500/10' : 'border-transparent hover:border-white/20'}"
										onclick={() => editAvatar = avatar}
									>
										<img src={avatar} alt="Avatar Option" class="w-full aspect-square rounded-full" />
									</button>
								{/each}
							</div>
						</div>

						<div class="username-edit">
							<label class="block text-xs uppercase text-slate-500 font-bold mb-2">Username</label>
							<input 
								type="text" 
								bind:value={editUsername}
								class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 font-bold focus:outline-none focus:border-violet-500 transition-all"
							/>
						</div>

						<div class="flex gap-3">
							<button class="btn-secondary flex-1 py-3 rounded-xl text-sm font-bold" onclick={() => isEditing = false}>Cancel</button>
							<button class="btn-primary flex-1 py-3 rounded-xl text-sm font-bold" onclick={saveProfile}>Save</button>
						</div>
					</div>
				{:else}
					<div class="view-mode animate-fade-in">
						<div class="avatar-wrapper mb-6 relative inline-block">
							<img src={user?.avatar} alt="Avatar" class="w-32 h-32 rounded-full border-4 border-violet-500/30 p-1" />
							<button 
								class="absolute bottom-0 right-0 w-8 h-8 bg-violet-500 rounded-full flex items-center justify-center text-xs shadow-lg border-2 border-[#0a0a0c] hover:scale-110 transition-transform"
								onclick={() => isEditing = true}
							>✎</button>
						</div>
						<h1 class="text-3xl font-black mb-1">{user?.username}</h1>
						<p class="text-slate-500 text-sm mb-6">Member since May 2026</p>
						
						<div class="badge inline-flex items-center gap-2 px-4 py-1 bg-violet-500/10 rounded-full text-violet-400 text-xs font-bold uppercase tracking-widest border border-violet-500/20">
							<span class="w-2 h-2 rounded-full bg-violet-500"></span>
							Pro Player
						</div>
					</div>
				{/if}
			</div>

			<div class="glass-card p-8 border border-white/10 rounded-[2.5rem]">
				<h3 class="text-sm font-black uppercase tracking-widest text-slate-500 mb-6">Account Settings</h3>
				<div class="space-y-4">
					<button class="w-full text-left p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors flex justify-between items-center group" onclick={() => isEditing = true}>
						<span class="font-bold">Edit Profile</span>
						<span class="opacity-0 group-hover:opacity-100 transition-opacity">→</span>
					</button>
					<button class="w-full text-left p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors flex justify-between items-center group">
						<span class="font-bold">Security</span>
						<span class="opacity-0 group-hover:opacity-100 transition-opacity">→</span>
					</button>
					<button class="w-full text-left p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors flex justify-between items-center group text-rose-400">
						<span class="font-bold">Delete Account</span>
					</button>
				</div>
			</div>
		</div>

		<!-- Main Content -->
		<div class="lg:col-span-2 space-y-8">
			<!-- Stats Grid -->
			<div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
				{#each stats as stat}
					<div class="glass-card p-6 border border-white/10 rounded-3xl text-center">
						<div class="text-[10px] uppercase font-black text-slate-500 tracking-widest mb-1">{stat.label}</div>
						<div class="text-2xl font-black text-white">{stat.value}</div>
					</div>
				{/each}
			</div>

			<!-- Performance Chart -->
			<div class="glass-card p-8 border border-white/10 rounded-[3rem] h-64 flex flex-col justify-center items-center text-center">
				<div class="text-slate-500 mb-4 uppercase tracking-[0.3em] text-[10px] font-black">Performance Overview</div>
				<div class="w-full h-32 flex items-end justify-center gap-2">
					{#each Array(12) as _, i}
						<div class="w-full bg-violet-500/20 rounded-t-lg transition-all hover:bg-violet-500" style="height: {Math.random() * 100}%"></div>
					{/each}
				</div>
				<div class="flex justify-between w-full mt-4 text-[10px] text-slate-600 font-bold">
					<span>MAY 01</span>
					<span>MAY 15</span>
					<span>MAY 30</span>
				</div>
			</div>

			<!-- Match History -->
			<div>
				<h3 class="text-xl font-black mb-6 px-4 text-center sm:text-left">Match History</h3>
				<div class="glass-card overflow-hidden border border-white/10 rounded-[2.5rem]">
					<div class="divide-y divide-white/5">
						{#each gameHistory as match}
							<div class="p-6 flex justify-between items-center hover:bg-white/5 transition-colors">
								<div class="flex items-center gap-4">
									<div class="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-2xl">🎮</div>
									<div>
										<div class="font-bold text-sm sm:text-base">{match.game}</div>
										<div class="text-[10px] sm:text-xs text-slate-500">{match.date}</div>
									</div>
								</div>
								<div class="text-right">
									<div class="font-black text-sm sm:text-lg text-{match.color}-400">{match.prize}</div>
									<div class="text-[9px] sm:text-[10px] font-bold uppercase text-slate-600">{match.result}</div>
								</div>
							</div>
						{/each}
					</div>
				</div>
			</div>
		</div>
	</div>
</div>
