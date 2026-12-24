<script>
  import { enhance } from '$app/forms';
  import { categories } from '$lib/config.js';
  let { data, form } = $props();
  const today = new Date().toISOString().slice(0, 10);
  let tab = $state('work');
  let busy = $state(false);
</script>

<svelte:head><title>Admin | Rubixx Global</title><meta name="robots" content="noindex" /></svelte:head>

{#snippet notice(scope)}
  {#if form?.scope === scope}
    {#if form.error}<p class="err" role="alert">{form.error}</p>{/if}
    {#if form.success}<p class="ok" role="status">{form.success}</p>{/if}
  {/if}
{/snippet}

<div class="wrap page">
  <header>
    <a href="/" class="back">View site</a>
    {#if data.ok}
      <form method="POST" action="?/logout" use:enhance><button class="btn ghost small">Log out</button></form>
    {/if}
  </header>

  {#if !data.ok}
    <form class="box login" method="POST" action="?/login" use:enhance>
      <h1>Admin login</h1>
      <label>Password <input type="password" name="password" required autocomplete="current-password" /></label>
      {@render notice('login')}
      <button class="btn">Log in</button>
    </form>
  {:else}
    <div class="tabs" role="group" aria-label="Admin sections">
      <button class:on={tab === 'work'} aria-pressed={tab === 'work'} onclick={() => (tab = 'work')}>Installations</button>
      <button class:on={tab === 'services'} aria-pressed={tab === 'services'} onclick={() => (tab = 'services')}>Services</button>
    </div>

    {#if tab === 'work'}
      <h1>Add an installation</h1>
      <form class="box" method="POST" action="?/add" enctype="multipart/form-data"
        use:enhance={() => { busy = true; return async ({ update }) => { await update(); busy = false; }; }}>
        <label>Title <input name="title" required placeholder="Starlink install at Grand Palm Hotel" /></label>
        <div class="row">
          <label>Type
            <select name="category">{#each categories as c}<option>{c}</option>{/each}</select>
          </label>
          <label>Location <input name="location" placeholder="Asaba" /></label>
          <label>Date <input type="date" name="date" value={today} /></label>
        </div>
        <label>Short description <textarea name="description" rows="3" placeholder="What was installed and for who"></textarea></label>
        <label>Photo <input type="file" name="image" accept="image/jpeg,image/png,image/webp" required /></label>
        {@render notice('work')}
        <button class="btn" disabled={busy}>{busy ? 'Publishing...' : 'Publish'}</button>
      </form>

      <h2>Published ({data.projects.length})</h2>
      <ul class="list">
        {#each data.projects as p (p.id)}
          <li>
            <img src="/uploads/{p.image}" alt="" />
            <div><strong>{p.title}</strong><br /><small>{p.category}{p.location ? ', ' + p.location : ''}</small></div>
            <form method="POST" action="?/remove" use:enhance={({ cancel }) => { if (!confirm('Delete this installation?')) cancel(); }}>
              <input type="hidden" name="id" value={p.id} />
              <button class="btn ghost small del">Delete</button>
            </form>
          </li>
        {/each}
      </ul>
    {:else}
      <h1>Add a service</h1>
      <form class="box" method="POST" action="?/serviceAdd" use:enhance>
        <label>Title <input name="title" required placeholder="CCTV installation" /></label>
        <label>Description <textarea name="text" rows="3" placeholder="One or two sentences about what you offer"></textarea></label>
        {@render notice('service')}
        <button class="btn">Add service</button>
      </form>

      <h2>Services on the site ({data.services.length})</h2>
      <div class="svc-list">
        {#each data.services as s (s.id)}
          <form class="box svc" method="POST" action="?/serviceUpdate"
            use:enhance={() => async ({ update }) => { await update({ reset: false }); }}>
            <input type="hidden" name="id" value={s.id} />
            <label>Title <input name="title" value={s.title} required /></label>
            <label>Description <textarea name="text" rows="3" value={s.text}></textarea></label>
            <div class="actions">
              <button class="btn small">Save</button>
              <button class="btn ghost small del" formaction="?/serviceRemove"
                onclick={(e) => { if (!confirm('Delete this service?')) e.preventDefault(); }}>Delete</button>
            </div>
          </form>
        {/each}
      </div>
    {/if}
  {/if}
</div>

<style>
  .page{max-width:720px;padding:1.5rem 0 4rem}
  header{display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem}
  .back{font-weight:600;color:var(--orange-dark)}
  .tabs{display:flex;gap:.5rem;margin-bottom:1.8rem}
  .tabs button{font:600 .95rem var(--body);padding:.5rem 1.1rem;border-radius:99px;border:1.5px solid #000;background:#fff;cursor:pointer}
  .tabs button.on{background:#000;color:#fff}
  h1{font-size:1.8rem;margin-bottom:1.2rem}
  h2{font-size:1.3rem;margin:2.5rem 0 1rem}
  .box{display:grid;gap:1rem;background:var(--grey);padding:1.5rem;border-radius:8px;border-top:4px solid var(--orange)}
  .login{max-width:380px;margin:3rem auto}
  label{display:grid;gap:.3rem;font-weight:600;font-size:.95rem}
  input,select,textarea{font:400 1rem var(--body);padding:.65rem .75rem;border:1.5px solid #bdb7b0;border-radius:6px;background:#fff;width:100%}
  .row{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:1rem}
  .btn{justify-self:start}
  .btn:disabled{opacity:.6}
  .err{color:#b00020;font-weight:500}
  .ok{color:#1b6b2f;font-weight:500}
  .list{list-style:none;padding:0;display:grid;gap:.7rem}
  .list li{display:grid;grid-template-columns:64px 1fr auto;gap:1rem;align-items:center;border:1px solid var(--line);border-radius:8px;padding:.6rem}
  .list img{width:64px;height:48px;object-fit:cover;border-radius:4px}
  .svc-list{display:grid;gap:1rem}
  .svc{border-top-width:1px;background:#fff;border:1px solid var(--line)}
  .actions{display:flex;gap:.6rem}
  .del{color:#b00020}
  small{color:var(--muted)}
</style>
