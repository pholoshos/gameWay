<script>
    import { onMount } from 'svelte';
    import { auth } from '$lib/authStore';
    import { api } from '$lib/api';
    import MarketCard from '$lib/components/MarketCard.svelte';
    
    let user = $derived(auth.user?.user);
    let allMarkets = $state([]);
    let bookmarkedMarkets = $state([]);
    let loading = $state(true);

    onMount(async () => {
        if (!auth.isLoggedIn) {
            window.location.href = '/login';
            return;
        }

        try {
            await auth.sync(); // Fetch latest profile and balance
            allMarkets = await api.getMarkets();
            
            // Filter out bookmarked markets
            const bookmarkIds = user?.profile?.bookmarks || [];
            bookmarkedMarkets = allMarkets.filter(m => bookmarkIds.includes(m._id));
        } catch (err) {
            console.error(err);
        } finally {
            loading = false;
        }
    });

    function getInitials(name) {
        if (!name) return '?';
        return name.substring(0, 2).toUpperCase();
    }
</script>

<svelte:head>
    <title>Profile - GameWay</title>
</svelte:head>

<div class="profile-container max-w-5xl mx-auto px-4 py-8">
    {#if loading}
        <div class="flex justify-center p-20">
            <div class="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
    {:else if user}
        <!-- Profile Header -->
        <div class="glass-card p-8 rounded-3xl border border-white/5 flex flex-col md:flex-row items-center gap-8 mb-12 relative overflow-hidden">
            <div class="absolute inset-0 bg-gradient-to-br from-violet-500/10 to-transparent pointer-events-none"></div>
            
            <div class="w-32 h-32 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 p-1 relative z-10 flex-shrink-0">
                <div class="w-full h-full rounded-full bg-[var(--bg-dark)] flex items-center justify-center text-4xl font-black">
                    {getInitials(user.username)}
                </div>
            </div>

            <div class="flex-grow text-center md:text-left relative z-10">
                <h1 class="text-3xl font-black mb-1">{user.username}</h1>
                <p class="text-slate-400 mb-4">{user.email}</p>
                
                <div class="flex flex-wrap gap-4 justify-center md:justify-start">
                    <div class="px-4 py-2 rounded-xl bg-white/5 border border-white/5">
                        <span class="text-xs text-slate-400 uppercase tracking-wider block mb-1">Balance</span>
                        <span class="font-bold text-violet-400">${user.balance?.toFixed(2) || '0.00'}</span>
                    </div>
                    <div class="px-4 py-2 rounded-xl bg-white/5 border border-white/5">
                        <span class="text-xs text-slate-400 uppercase tracking-wider block mb-1">Rank</span>
                        <span class="font-bold text-amber-400">{user.profile?.rank || 'Beginner'}</span>
                    </div>
                    <div class="px-4 py-2 rounded-xl bg-white/5 border border-white/5">
                        <span class="text-xs text-slate-400 uppercase tracking-wider block mb-1">Total Earnings</span>
                        <span class="font-bold text-emerald-400">${user.profile?.totalEarnings?.toFixed(2) || '0.00'}</span>
                    </div>
                </div>
            </div>

            <div class="relative z-10">
                <a href="/wallet" class="btn-primary py-3 px-6 rounded-xl font-bold whitespace-nowrap inline-block">Manage Wallet</a>
            </div>
        </div>

        <!-- Bookmarked Markets -->
        <div>
            <div class="flex items-center justify-between mb-6">
                <h2 class="text-2xl font-bold">Watchlist</h2>
                <span class="text-sm text-slate-400">{bookmarkedMarkets.length} Saved</span>
            </div>

            {#if bookmarkedMarkets.length > 0}
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {#each bookmarkedMarkets as market}
                        <MarketCard {...market} />
                    {/each}
                </div>
            {:else}
                <div class="text-center py-16 glass-card rounded-2xl border border-white/5 border-dashed">
                    <svg class="w-12 h-12 text-slate-600 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                    </svg>
                    <h3 class="text-lg font-bold mb-2">No markets saved</h3>
                    <p class="text-slate-400 max-w-sm mx-auto mb-6">Bookmark markets you're interested in to track their probabilities easily.</p>
                    <a href="/" class="text-violet-400 hover:text-violet-300 font-bold">Explore Markets →</a>
                </div>
            {/if}
        </div>
    {/if}
</div>
