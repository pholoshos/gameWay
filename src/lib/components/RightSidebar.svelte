<script>
  let { sidebarData = { breakingNews: [], hotTopics: [] } } = $props();
  
  let breakingNews = $derived(sidebarData.breakingNews);
  let hotTopics = $derived(sidebarData.hotTopics);
</script>

<div class="right-sidebar">
  <div class="section mb-8">
    <div class="section-header flex items-center justify-between mb-4 cursor-pointer hover:text-white transition-colors text-secondary">
      <h2 class="text-lg font-bold text-primary">Breaking news</h2>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
    </div>
    
    <div class="news-list flex flex-col gap-4">
      {#each breakingNews as news, i}
        <div class="news-item flex gap-3 cursor-pointer group">
          <span class="index text-muted text-sm mt-0.5">{i + 1}</span>
          <div class="news-content flex-1">
            <div class="flex justify-between items-start gap-4">
              <h3 class="news-title text-sm group-hover:text-white transition-colors">{news.title}</h3>
              <div class="news-stats text-right">
                <div class="prob font-bold">{news.prob}%</div>
                <div class="change text-xs {news.trend === 'up' ? 'text-green' : 'text-red'} flex items-center justify-end gap-1">
                  {#if news.trend === 'up'}
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="17 11 12 6 7 11"></polyline><polyline points="17 18 12 13 7 18"></polyline></svg>
                  {:else}
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="7 13 12 18 17 13"></polyline><polyline points="7 6 12 11 17 6"></polyline></svg>
                  {/if}
                  {news.change.replace('+', '').replace('-', '')}
                </div>
              </div>
            </div>
          </div>
        </div>
      {/each}
    </div>
  </div>
  
  <div class="section mb-8">
    <div class="section-header flex items-center justify-between mb-4 cursor-pointer hover:text-white transition-colors text-secondary">
      <h2 class="text-lg font-bold text-primary">Hot topics</h2>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
    </div>
    
    <div class="topics-list flex flex-col gap-4">
      {#each hotTopics as topic, i}
        <div class="topic-item flex items-center justify-between cursor-pointer group">
          <div class="flex items-center gap-3">
            <span class="index text-muted text-sm">{i + 1}</span>
            <span class="topic-title text-sm group-hover:text-white transition-colors">{topic.title}</span>
          </div>
          <div class="topic-stats flex items-center gap-2 text-xs text-secondary">
            <span>{topic.volume} today</span>
            <span class="fire-icon text-red">🔥</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
          </div>
        </div>
      {/each}
    </div>
  </div>
  
  <button class="explore-btn w-full">Explore all</button>
</div>

<style>
  .right-sidebar {
    width: 320px;
    flex-shrink: 0;
  }
  
  .text-primary { color: var(--text-primary); }
  .text-secondary { color: var(--text-secondary); }
  .text-muted { color: var(--text-muted); }
  .text-green { color: var(--accent-green); }
  .text-red { color: var(--accent-red); }
  
  .mb-8 { margin-bottom: 2rem; }
  .mb-4 { margin-bottom: 1rem; }
  .mt-0\.5 { margin-top: 0.125rem; }
  
  .cursor-pointer { cursor: pointer; }
  .transition-colors { transition: color 0.2s; }
  .hover\:text-white:hover { color: white; }
  .group:hover .group-hover\:text-white { color: white; }
  
  .news-title {
    color: var(--text-secondary);
    line-height: 1.4;
  }
  
  .explore-btn {
    width: 100%;
    padding: 12px;
    border-radius: 24px;
    border: 1px solid var(--border-color);
    background-color: transparent;
    color: var(--text-primary);
    font-weight: 600;
    font-size: 0.875rem;
    transition: background-color 0.2s;
  }
  
  .explore-btn:hover {
    background-color: var(--bg-hover);
  }
  
  @media (max-width: 1024px) {
    .right-sidebar {
      width: 100%;
      margin-top: 2rem;
    }
  }
</style>
