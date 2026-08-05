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
        <svg class="w-7 h-7 text-indigo-600 group-hover:text-indigo-500 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
          <polyline points="2 17 12 22 22 17"></polyline>
          <polyline points="2 12 12 17 22 12"></polyline>
        </svg>
        <span class="text-xl font-bold tracking-tight text-slate-900 group-hover:text-indigo-600 transition-colors hidden sm:block">GameWay</span>
      </button>
    </div>
    
    <!-- Desktop Menu -->
    <div class="hidden md:flex items-center gap-6">
      <button onclick={() => goto('/')} class="text-sm font-semibold text-slate-600 hover:text-indigo-600 transition-colors cursor-pointer">
        Arena
      </button>
      
      {#if user}
        <button onclick={() => goto('/wallet')} class="group flex items-center gap-2 px-4 py-1.5 bg-white rounded-full border border-slate-200 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all cursor-pointer">
          <svg class="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          <span class="font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">${user.balance || '0.00'}</span>
        </button>
        <button onclick={logout} class="text-sm font-semibold text-slate-500 hover:text-red-500 transition-colors cursor-pointer">
          Sign Out
        </button>
      {:else}
        <div class="flex gap-3">
          <button onclick={() => goto('/login')} class="px-4 py-1.5 text-sm font-semibold text-slate-600 hover:text-indigo-600 transition-colors cursor-pointer">
            Log In
          </button>
          <button onclick={() => goto('/register')} class="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold rounded-full shadow-md hover:shadow-lg transition-all cursor-pointer">
            Play Now
          </button>
        </div>
      {/if}
    </div>

    <!-- Mobile Menu Toggle -->
    <div class="md:hidden flex items-center gap-4">
      {#if user}
        <button onclick={() => goto('/wallet')} class="flex items-center gap-1.5 px-3 py-1 bg-white rounded-full border border-slate-200 shadow-sm">
          <span class="text-xs font-bold text-slate-800">${user.balance || '0.00'}</span>
        </button>
      {/if}
      <button onclick={() => mobileMenuOpen = !mobileMenuOpen} class="text-slate-600 hover:text-slate-900">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d={mobileMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"}/>
        </svg>
      </button>
    </div>
  </div>

  <!-- Mobile Menu -->
  {#if mobileMenuOpen}
    <div transition:slide class="md:hidden bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 pt-2 pb-4 space-y-2 shadow-lg absolute w-full left-0 top-16">
      <button onclick={() => { goto('/'); mobileMenuOpen = false; }} class="block w-full text-left px-4 py-3 font-semibold text-slate-700 hover:text-indigo-600 hover:bg-slate-50 rounded-xl">
        Arena
      </button>
      {#if user}
        <button onclick={() => { goto('/wallet'); mobileMenuOpen = false; }} class="block w-full text-left px-4 py-3 font-semibold text-slate-700 hover:text-indigo-600 hover:bg-slate-50 rounded-xl">
          Wallet
        </button>
        <button onclick={logout} class="block w-full text-left px-4 py-3 font-semibold text-red-500 hover:bg-red-50 rounded-xl">
          Sign Out
        </button>
      {:else}
        <button onclick={() => { goto('/login'); mobileMenuOpen = false; }} class="block w-full text-left px-4 py-3 font-semibold text-slate-700 hover:text-indigo-600 hover:bg-slate-50 rounded-xl">
          Log In
        </button>
        <button onclick={() => { goto('/register'); mobileMenuOpen = false; }} class="block w-full text-left px-4 py-3 font-bold text-indigo-600 hover:bg-indigo-50 rounded-xl">
          Create Account
        </button>
      {/if}
    </div>
  {/if}
</nav>

<style>
  .top-nav {
    background-color: rgba(255, 255, 255, 0.85);
    border-bottom: 1px solid rgba(226, 232, 240, 0.8);
    position: sticky;
    top: 0;
    z-index: 100;
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
  }
</style>
