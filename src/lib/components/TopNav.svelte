<script>
  import { auth } from '$lib/authStore';
  import { goto } from '$app/navigation';
  import { slide } from 'svelte/transition';

  let user = $state(null);
  let mobileMenuOpen = $state(false);

  auth.subscribe(val => {
    user = val;
  });

  function logout() {
    auth.logout();
    mobileMenuOpen = false;
  }
</script>

<nav class="top-nav">
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center h-16">
    <div class="flex items-center gap-4">
      <button onclick={() => goto('/')} class="flex items-center gap-2 cursor-pointer group">
        <svg class="w-7 h-7 text-cyan-400 group-hover:text-cyan-300 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
          <polyline points="2 17 12 22 22 17"></polyline>
          <polyline points="2 12 12 17 22 12"></polyline>
        </svg>
        <span class="text-xl font-bold tracking-tight text-white group-hover:text-cyan-50 transition-colors hidden sm:block">GameWay</span>
      </button>
    </div>
    
    <!-- Desktop Menu -->
    <div class="hidden md:flex items-center gap-6">
      <button onclick={() => goto('/')} class="text-sm font-medium text-slate-300 hover:text-cyan-400 transition-colors cursor-pointer">
        Arena
      </button>
      
      {#if user}
        <button onclick={() => goto('/wallet')} class="group flex items-center gap-2 px-3 py-1.5 bg-slate-800/50 rounded-lg border border-slate-700 hover:border-cyan-500/50 hover:bg-slate-800 transition-all cursor-pointer">
          <svg class="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          <span class="font-semibold text-slate-100 group-hover:text-white">${user.balance || '0.00'}</span>
        </button>
        <button onclick={logout} class="text-sm font-medium text-slate-400 hover:text-red-400 transition-colors cursor-pointer">
          Sign Out
        </button>
      {:else}
        <div class="flex gap-3">
          <button onclick={() => goto('/login')} class="px-4 py-1.5 text-sm font-medium text-slate-300 hover:text-cyan-400 transition-colors cursor-pointer">
            Log In
          </button>
          <button onclick={() => goto('/register')} class="px-4 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-slate-900 text-sm font-bold rounded-md transition-all cursor-pointer">
            Play Now
          </button>
        </div>
      {/if}
    </div>

    <!-- Mobile Menu Toggle -->
    <div class="md:hidden flex items-center gap-4">
      {#if user}
        <button onclick={() => goto('/wallet')} class="flex items-center gap-1.5 px-2 py-1 bg-slate-800 rounded border border-slate-700">
          <span class="text-xs font-bold text-emerald-400">${user.balance || '0.00'}</span>
        </button>
      {/if}
      <button onclick={() => mobileMenuOpen = !mobileMenuOpen} class="text-slate-300 hover:text-white">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d={mobileMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"}/>
        </svg>
      </button>
    </div>
  </div>

  <!-- Mobile Menu -->
  {#if mobileMenuOpen}
    <div transition:slide class="md:hidden bg-slate-900 border-b border-slate-800 px-4 pt-2 pb-4 space-y-2 shadow-lg">
      <button onclick={() => { goto('/'); mobileMenuOpen = false; }} class="block w-full text-left px-3 py-2 text-slate-300 hover:text-cyan-400 hover:bg-slate-800 rounded-md">
        Arena
      </button>
      {#if user}
        <button onclick={() => { goto('/wallet'); mobileMenuOpen = false; }} class="block w-full text-left px-3 py-2 text-slate-300 hover:text-cyan-400 hover:bg-slate-800 rounded-md">
          Wallet
        </button>
        <button onclick={logout} class="block w-full text-left px-3 py-2 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-md">
          Sign Out
        </button>
      {:else}
        <button onclick={() => { goto('/login'); mobileMenuOpen = false; }} class="block w-full text-left px-3 py-2 text-slate-300 hover:text-cyan-400 hover:bg-slate-800 rounded-md">
          Log In
        </button>
        <button onclick={() => { goto('/register'); mobileMenuOpen = false; }} class="block w-full text-left px-3 py-2 text-cyan-400 font-bold hover:bg-slate-800 rounded-md">
          Create Account
        </button>
      {/if}
    </div>
  {/if}
</nav>

<style>
  .top-nav {
    background-color: rgba(11, 15, 25, 0.85);
    border-bottom: 1px solid rgba(51, 65, 85, 0.5);
    position: sticky;
    top: 0;
    z-index: 100;
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
  }
</style>
