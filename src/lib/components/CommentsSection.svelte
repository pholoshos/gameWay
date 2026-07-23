<script>
    import { onMount } from 'svelte';
    import { api } from '$lib/api';
    import { auth } from '$lib/authStore';

    let { marketId } = $props();

    let comments = $state([]);
    let newCommentText = $state('');
    let loading = $state(true);
    let posting = $state(false);
    let error = $state(null);
    let currentUserId = $derived($auth.user?._id);

    onMount(async () => {
        if (marketId) {
            await fetchComments();
        }
    });

    async function fetchComments() {
        loading = true;
        try {
            comments = await api.getMarketComments(marketId);
        } catch (err) {
            console.error("Failed to load comments", err);
        } finally {
            loading = false;
        }
    }

    async function submitComment() {
        if (!$auth.isAuthenticated) {
            error = "Please log in to comment.";
            return;
        }
        if (!newCommentText.trim()) return;

        posting = true;
        error = null;
        try {
            const comment = await api.postComment({
                marketId,
                text: newCommentText
            });
            comments = [comment, ...comments];
            newCommentText = '';
        } catch (err) {
            error = err.message || "Failed to post comment.";
        } finally {
            posting = false;
        }
    }

    async function toggleLike(commentId) {
        if (!$auth.isAuthenticated) {
            error = "Please log in to like.";
            return;
        }
        try {
            const res = await api.likeComment(commentId);
            // Update the local comment state
            comments = comments.map(c => {
                if (c._id === commentId) {
                    let newLikes = [...c.likes];
                    if (res.isLiked) {
                        newLikes.push(currentUserId);
                    } else {
                        newLikes = newLikes.filter(id => id !== currentUserId);
                    }
                    return { ...c, likes: newLikes };
                }
                return c;
            });
        } catch (err) {
            console.error("Failed to toggle like", err);
        }
    }

    function timeAgo(dateString) {
        const date = new Date(dateString);
        const seconds = Math.floor((new Date() - date) / 1000);
        
        let interval = seconds / 31536000;
        if (interval > 1) return Math.floor(interval) + "y";
        interval = seconds / 2592000;
        if (interval > 1) return Math.floor(interval) + "mo";
        interval = seconds / 86400;
        if (interval > 1) return Math.floor(interval) + "d";
        interval = seconds / 3600;
        if (interval > 1) return Math.floor(interval) + "h";
        interval = seconds / 60;
        if (interval > 1) return Math.floor(interval) + "m";
        return Math.floor(seconds) + "s";
    }
</script>

<div class="comments-section mt-12">
    <div class="comments-header flex gap-6 text-sm font-semibold mb-6">
        <span class="active">Comments ({comments.length})</span>
        <span class="text-secondary cursor-pointer hover:text-white">Top Holders</span>
        <span class="text-secondary cursor-pointer hover:text-white">Positions</span>
        <span class="text-secondary cursor-pointer hover:text-white">Activity</span>
    </div>

    <div class="comment-input-box bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl p-2 mb-6 flex flex-col">
        <textarea 
            bind:value={newCommentText}
            placeholder="Add a comment..."
            class="bg-transparent w-full text-white resize-none outline-none p-2 text-sm"
            rows="2"
        ></textarea>
        <div class="actions flex justify-between items-center px-2 mt-2">
            <div class="flex gap-4 text-secondary">
                <button class="hover:text-white"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><path d="M8 14s1.5 2 4 2 4-2 4-2"></path><line x1="9" y1="9" x2="9.01" y2="9"></line><line x1="15" y1="9" x2="15.01" y2="9"></line></svg></button>
                <button class="hover:text-white"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg></button>
            </div>
            <button 
                class="post-btn bg-[#0ea5e9] hover:bg-[#0284c7] text-white px-4 py-1.5 rounded-full text-sm font-semibold disabled:opacity-50"
                disabled={posting || !newCommentText.trim()}
                onclick={submitComment}
            >
                Post
            </button>
        </div>
    </div>
    
    {#if error}
        <div class="text-red-500 text-sm mb-4">{error}</div>
    {/if}

    <div class="comments-filters flex justify-between text-xs text-secondary mb-6 border-b border-[var(--border-color)] pb-3">
        <div class="flex items-center gap-4">
            <span class="cursor-pointer font-semibold text-white flex items-center gap-1">Newest <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg></span>
            <label class="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" class="rounded bg-[var(--bg-input)] border-[var(--border-color)]" />
                Holders
            </label>
        </div>
        <div class="bg-[var(--bg-input)] px-3 py-1 rounded-full flex items-center gap-2 cursor-pointer hover:bg-opacity-80">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
            Beware of external links.
        </div>
    </div>

    {#if loading}
        <div class="text-center text-secondary py-8">Loading comments...</div>
    {:else if comments.length === 0}
        <div class="text-center text-secondary py-12 text-sm">No comments</div>
    {:else}
        <div class="comments-list flex flex-col gap-6">
            {#each comments as comment}
                <div class="comment-item flex gap-3">
                    <img src={comment.userId?.avatar || 'https://api.dicebear.com/7.x/identicon/svg?seed=' + comment.userId?._id} alt="avatar" class="w-8 h-8 rounded-full" />
                    <div class="comment-content flex-1">
                        <div class="flex justify-between items-start">
                            <div class="flex items-center gap-2 mb-1">
                                <span class="font-bold text-sm text-white">{comment.userId?.username || 'User'}</span>
                                <span class="text-xs text-secondary">{timeAgo(comment.createdAt)}</span>
                            </div>
                            <button class="text-secondary hover:text-white"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1"></circle><circle cx="19" cy="12" r="1"></circle><circle cx="5" cy="12" r="1"></circle></svg></button>
                        </div>
                        <p class="text-sm text-gray-200 mb-2 whitespace-pre-wrap">{comment.text}</p>
                        
                        {#if comment.imageUrl}
                            <img src={comment.imageUrl} alt="attached" class="rounded-lg max-w-full mb-2 max-h-60 object-contain" />
                        {/if}

                        <div class="comment-actions flex items-center gap-4 text-xs text-secondary">
                            <button 
                                class="flex items-center gap-1 hover:text-white {comment.likes.includes(currentUserId) ? 'text-[#0ea5e9]' : ''}"
                                onclick={() => toggleLike(comment._id)}
                            >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill={comment.likes.includes(currentUserId) ? 'currentColor' : 'none'} stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
                                {comment.likes.length}
                            </button>
                            {#if comment.replies?.length}
                                <button class="hover:text-white flex items-center gap-1">
                                    {comment.replies.length} Replies
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg>
                                </button>
                            {/if}
                        </div>
                    </div>
                </div>
            {/each}
        </div>
    {/if}
</div>

<style>
    .comments-header .active {
        color: var(--text-primary);
        border-bottom: 2px solid var(--text-primary);
        padding-bottom: 4px;
    }
</style>
