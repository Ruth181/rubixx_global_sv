<script>
  import { site } from '$lib/config.js';
  import Icon from '$lib/Icon.svelte';
  let { data } = $props();
  const PAGE = 9;
  let active = $state('All');
  let visible = $state(PAGE);
  let loading = $state(false);
  let error = $state(false);
  let selectedServiceId  = $state(null)
  let serviceProjects = $state(null); 

  let filtered = $derived(selectedServiceId === null ? 
    data.projects : serviceProjects
  );

  const projects = $derived(serviceProjects ?? data.projects);
  const shown = $derived(filtered.slice(0, visible));
  const fmt = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) : '');
  

  async function select(id) {
    selectedServiceId = id;   // pass null for "All"
    visible = PAGE;       // restart Load more
    error = false;

    if (id === null) { serviceProjects = null; return; }

    loading = true;
    try {

      const res = await fetch(`/api/uploads/${id}`);
      if (!res.ok) throw new Error();
      const result = await res.json();
      if (selectedServiceId !== id) return;   // ignore a stale response
      serviceProjects = result;

    } catch {

      if (selectedServiceId !== id) return;
      serviceProjects = [];
      error = true;

    } finally {
      if (selectedServiceId === id) loading = false;
    }
  }

</script>

<svelte:head>
  <title>{site.name} | Starlink, smart key and ICT installations</title>
  <meta name="description" content={site.intro} />
</svelte:head>

<header class="nav">
  <div class="wrap bar">
    <a class="logo" href="#top" aria-label="{site.name} home">
      <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><rect x="3" y="3" width="20" height="20" rx="3" fill="#cc5500" transform="rotate(45 13 13)" /><rect x="9" y="9" width="8" height="8" fill="#000" transform="rotate(45 13 13)" /></svg>
      {site.name}
    </a>
    <nav aria-label="Main">
      <a href="#services">Services</a>
      <a href="#work">Our work</a>
      <a class="btn small" href="#contact">Contact</a>
    </nav>
  </div>
</header>

<main id="top">
  <section class="hero">
    <svg class="arcs" viewBox="0 0 600 600" aria-hidden="true">
      {#each [60, 130, 200, 270, 340] as r, i}
        <circle cx="600" cy="600" {r} fill="none" stroke="#cc5500" stroke-width="3" opacity={1 - i * 0.17} />
      {/each}
      <circle cx="600" cy="600" r="14" fill="#cc5500" />
    </svg>
    <div class="wrap">
      <h1>{site.tagline}</h1>
      <p>{site.intro}</p>
      <div class="cta">
        <a class="btn" href="#contact">Get a quote</a>
        <a class="btn ghost" href="#work">See installations</a>
      </div>
    </div>
  </section>

  <section id="services" class="section">
    <div class="wrap">
      <h2>What we install</h2>
      <div class="services">
      {#if data.serviceError}
        <p class="empty">Services are unavailable right now. Please check back soon.</p>
      {:else}
        {#each data.services as s (s.id)}
          <article>
            <h3>{s.service_name}</h3>
            <p>{s.service_description}</p>
          </article>
        {/each}
      {/if}
      </div>
    </div>
  </section>

  <section id="work" class="section grey">
    <div class="wrap">
      <h2>Recent installations</h2>
      <div class="filters" role="group" aria-label="Filter by type">
        {#each [{service_name : 'All'}, ...data.services] as c}
          <button class:on={active === c} aria-pressed={active === c} 
          onclick={() => { 
            active = c; visible = PAGE;
            if(c.service_name == "All"){
              select(null)
            }else{
              select(c.id)
            }
          }}>
          {c.service_name}
        </button>
        {/each}
      </div>
      {#if loading}
        <p class="empty">Loading...</p>
      {:else if error}
        <p class="empty">Couldn't load installations for this service. Try again.</p>
      {:else if shown.length}
        <div class="grid">
          {#each shown as p (p.id)}
            <figure class="card">
              {#if p.resource_type === 'video'}
                <video src={p.upload_url} 
                controls preload="metadata" 
                playsinline 
                poster={p.upload_url.replace(/\.(mp4|mov|webm)$/i, '.jpg')}
                style="width: 100%; min-height: 220px;">
                </video>
              {:else}
              <img src="/uploads/{p.upload_url}" alt={p.title} loading="lazy" />
              {/if}
              <figcaption>
                <span class="tag">{p?.service?.service_name}</span>
                <h3>{p.title}</h3>
                {#if p.description}<p>{p.short_description}</p>{/if}
                <small>{[p.location, fmt(p.date)].filter(Boolean).join(', ')}</small>
              </figcaption>
            </figure>
          {/each}
        </div>
        {#if projects.length > visible}
          <div class="more">
            <button class="btn ghost" onclick={() => (visible += PAGE)}>Load more ({projects.length - visible} left)</button>
          </div>
        {/if}
      {:else}
        <p class="empty">No installations for this service yet.</p>
      {/if}
    </div>
  </section>

  <section id="contact" class="section dark">
    <div class="wrap contact">
      <div>
        <h2>Need something installed?</h2>
        <p>Tell us where you are and what you need. We reply with a clear plan and price.</p>
      </div>
      <ul>
        <li><a class="ci" href="https://wa.me/{site.whatsapp}"><Icon name="whatsapp"/> WhatsApp chat</a></li>
        <li><a class="ci" href="tel:{site.phone.replace(/\s/g, '')}"><Icon name="phone" /> {site.phone}</a></li>
        <li><a class="ci" href="mailto:{site.email}"><Icon name="mail" /> {site.email}</a></li>
        <li class="socials">
          {#each site.socials as s}
            <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.label} title={s.label}>
              <Icon name={s.label.toLowerCase()} size={22} />
            </a>
          {/each}
        </li>
      </ul>
      <!-- <ul>
        <li><a href="https://wa.me/{site.whatsapp}">WhatsApp chat</a></li>
        <li><a href="tel:{site.phone.replace(/\s/g, '')}">{site.phone}</a></li>
        <li><a href="mailto:{site.email}">{site.email}</a></li>
        <li class="socials">
          {#each site.socials as s}<a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a>{/each}
        </li>
      </ul> -->
    </div>
  </section>
</main>

<footer>
  <div class="wrap foot">
    <span>&copy; {new Date().getFullYear()} {site.name}</span>
    <a href="/admin">Admin</a>
  </div>
</footer>

<style>
  .nav{position:sticky;top:0;z-index:10;background:#000;color:#fff}
  .bar{display:flex;justify-content:space-between;align-items:center;height:64px}
  .logo{display:flex;align-items:center;gap:.6rem;font:700 1.2rem var(--head);text-decoration:none;letter-spacing:-.02em}
  nav{display:flex;align-items:center;gap:1.4rem}
  nav a:not(.btn){text-decoration:none;font-weight:500}
  nav a:not(.btn):hover{color:var(--orange)}
  .hero{position:relative;overflow:hidden;background:#000;color:#fff;padding:clamp(4rem,12vw,9rem) 0}
  .arcs{position:absolute;right:0;bottom:0;width:min(640px,90vw);height:auto}
  .hero .wrap{position:relative}
  h1{font-size:clamp(2.3rem,6vw,4.4rem);font-weight:700;max-width:16ch}
  .hero p{margin:1.4rem 0 2rem;max-width:46ch;font-size:1.15rem;color:#d8d3cc}
  .cta{display:flex;flex-wrap:wrap;gap:.8rem}
  .section{padding:clamp(3.5rem,8vw,6rem) 0}
  .grey{background:var(--grey)}
  h2{font-size:clamp(1.7rem,4vw,2.3rem);font-weight:700;margin-bottom:2rem}
  .services{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:2rem}
  .services article{border-top:4px solid var(--orange);padding-top:1rem}
  .services h3{font-size:1.35rem;margin-bottom:.5rem}
  .services p{color:var(--muted)}
  .filters{display:flex;flex-wrap:wrap;gap:.5rem;margin-bottom:1.8rem}
  .filters button{font:500 .95rem var(--body);padding:.45rem 1rem;border-radius:99px;border:1.5px solid #000;background:#fff;cursor:pointer}
  .filters button.on{background:#000;color:#fff}
  .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:1.5rem}
  .card{background:#fff;border-radius:8px;overflow:hidden;border:1px solid var(--line)}
  .card img{width:100%;aspect-ratio:4/3;object-fit:cover}
  figcaption{padding:1.1rem 1.2rem 1.3rem}
  .tag{display:inline-block;font-size:.8rem;font-weight:600;color:var(--orange-dark);margin-bottom:.3rem}
  figcaption h3{font-size:1.2rem;margin-bottom:.4rem}
  figcaption p{color:var(--muted);font-size:.95rem;margin-bottom:.6rem}
  small{color:var(--muted)}
  .empty{color:var(--muted)}
  .more{display:flex;justify-content:center;margin-top:2rem}
  .dark{background:#000;color:#fff}
  .contact{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:2.5rem;align-items:start}
  .contact p{color:#d8d3cc;max-width:38ch}
  .contact ul{list-style:none;padding:0;display:grid;gap:.8rem;font-size:1.15rem}
  .contact a{text-decoration:none;border-bottom:2px solid var(--orange)}
  .contact a:hover{color:var(--orange)}
  /* .socials{display:flex;flex-wrap:wrap;gap:1.2rem;font-size:1rem;padding-top:.6rem} */
  .socials{display:flex;flex-wrap:wrap;gap:.7rem;padding-top:.6rem}
  .contact .socials a{width:44px;height:44px;display:grid;place-items:center;border:2px solid #ffffff40;border-radius:50%}
  .contact .socials a:hover{background:var(--orange);border-color:var(--orange);color:#fff}
  footer{background:#000;color:#9a948d;border-top:1px solid #2a2a2a;padding:1.2rem 0;font-size:.9rem}
  .foot{display:flex;justify-content:space-between}
  @media (max-width:560px){nav a:not(.btn){display:none}}
</style>
