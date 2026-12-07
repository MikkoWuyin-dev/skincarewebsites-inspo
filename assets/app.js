/* ============================================================
   INSPO GALLERY — behaviour
   ============================================================ */
(function () {
  'use strict';

  const SITES = window.SITES || [];
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canAnimate = 'IntersectionObserver' in window && !reduceMotion;

  const TIER_LABEL = { top: 'Tier 1', strong: 'Tier 2', watch: 'Tier 3' };
  const TIER_CLASS = { top: 'badge--top', strong: 'badge--strong', watch: 'badge--watch' };

  const CLUSTER_LABEL = {
    clinical: 'Clinical / assessment-led',
    brand: 'Brand-led'
  };

  const TECH_LABEL = {
    'WebGL/3D': 'WebGL / 3D',
    'GSAP': 'GSAP',
    'custom-cursor': 'Custom cursor',
    'scroll-driven': 'Scroll-driven',
    'editorial-type': 'Editorial type',
    'micro-interactions': 'Micro-interactions',
    'page transitions': 'Page transitions',
    'marquee': 'Marquee',
    'parallax': 'Parallax',
    'pinned': 'Pinned sections',
    'video': 'Video',
    'quiz/builder': 'Quiz / builder',
    'loader': 'Loader',
    'kinetic-type': 'Kinetic type',
    'explorable': 'Explorable world',
    'horizontal scroll': 'Horizontal scroll'
  };

  const state = {
    tier: 'all',
    cluster: 'all',
    region: 'all',
    tech: 'all',
    sort: 'curated'
  };

  /* ---------------------------------------------------------- helpers */

  const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  function hostOf(url) {
    try { return new URL(url).host.replace(/^www\./, ''); } catch (e) { return url; }
  }

  function regionLabel(r) {
    return ({
      'Nigeria': 'Nigeria',
      'Pan-African': 'Pan-African',
      'Europe': 'Europe',
      'North America': 'N. America',
      'Asia-Pacific': 'Asia-Pacific',
      'South America': 'S. America',
      'UK': 'UK'
    })[r] || r;
  }

  /* ---------------------------------------------------------- filters */

  function buildFilters() {
    const clusterBar = $('#filter-cluster');
    const regionBar = $('#filter-region');
    const techBar = $('#filter-tech');
    const tierBar = $('#filter-tier');

    const regions = ['all', ...Array.from(new Set(SITES.map(s => s.region)))];
    const techs = ['all', ...Array.from(
      new Set(SITES.flatMap(s => s.techniques || []))
    )];

    const countBy = (fn) => SITES.filter(fn).length;

    const clusters = ['all', ...Array.from(new Set(SITES.map(s => s.cluster).filter(Boolean)))];

    clusterBar.innerHTML = clusters.map(c => {
      const n = c === 'all' ? SITES.length : countBy(s => s.cluster === c);
      const label = c === 'all' ? 'All pages' : (CLUSTER_LABEL[c] || c);
      return `<button class="chip chip--cluster" type="button" data-group="cluster" data-value="${c}" aria-pressed="${c === state.cluster}">
        ${label}<span class="chip__count">${n}</span>
      </button>`;
    }).join('');

    regionBar.innerHTML = regions.map(r => {
      const n = r === 'all' ? SITES.length : countBy(s => s.region === r);
      return `<button class="chip" type="button" data-group="region" data-value="${r}" aria-pressed="${r === state.region}">
        ${r === 'all' ? 'All regions' : regionLabel(r)}<span class="chip__count">${n}</span>
      </button>`;
    }).join('');

    techBar.innerHTML = techs.map(t => {
      const n = t === 'all' ? SITES.length : countBy(s => (s.techniques || []).includes(t));
      return `<button class="chip" type="button" data-group="tech" data-value="${t}" aria-pressed="${t === state.tech}">
        ${t === 'all' ? 'Any motion' : (TECH_LABEL[t] || t)}<span class="chip__count">${n}</span>
      </button>`;
    }).join('');

    tierBar.innerHTML = ['all', 'top', 'strong', 'watch'].map(t => {
      const n = t === 'all' ? SITES.length : countBy(s => s.tier === t);
      const label = t === 'all' ? 'All tiers' : TIER_LABEL[t];
      return `<button class="chip" type="button" data-group="tier" data-value="${t}" aria-pressed="${t === state.tier}">
        ${label}<span class="chip__count">${n}</span>
      </button>`;
    }).join('');

    $$('.chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const group = chip.dataset.group;
        const value = chip.dataset.value;
        state[group] = value;
        $$(`.chip[data-group="${group}"]`).forEach(c => {
          c.setAttribute('aria-pressed', String(c.dataset.value === value));
        });
        render();
      });
    });
  }

  /* ---------------------------------------------------------- render */

  function filtered() {
    return SITES.filter(s => {
      if (state.tier !== 'all' && s.tier !== state.tier) return false;
      if (state.cluster !== 'all' && (s.cluster || 'brand') !== state.cluster) return false;
      if (state.region !== 'all' && s.region !== state.region) return false;
      if (state.tech !== 'all' && !(s.techniques || []).includes(state.tech)) return false;
      return true;
    });
  }

  function cardHTML(site, index) {
    const c1 = (site.palette && site.palette[0]) || '#e9c4c7';
    const c2 = (site.palette && site.palette[1]) || '#8a8577';
    const isNG = site.region === 'Nigeria' || /Nigeri/.test(site.basedIn || '');
    const isClinical = site.cluster === 'clinical';
    const techniques = (site.techniques || []).slice(0, 3);

    const media = site.image
      ? `<img src="${site.image}" alt="${site.name} — visual reference" loading="lazy" decoding="async"
             onerror="this.parentNode.classList.add('is-fallback');this.remove();">
         <div class="card__cover" aria-hidden="true"><span>${site.name}</span></div>`
      : `<div class="card__cover"><span>${site.name}</span></div>`;

    const imgType = site.image
      ? `<span class="card__imgtype">${site.imageType}</span>`
      : '';

    return `
      <button class="card" type="button" data-index="${index}"
              style="--c1:${c1};--c2:${c2};" aria-label="Open teardown: ${site.name}">
        <div class="card__media ${site.image ? 'has-img' : 'no-img'}">
          ${media}
          <div class="card__tags">
            <span class="badge ${TIER_CLASS[site.tier]}">${TIER_LABEL[site.tier]}</span>
            ${isNG ? '<span class="badge badge--ng">Nigeria / African</span>' : ''}
            ${isClinical ? '<span class="badge badge--clinical">Clinical</span>' : ''}
          </div>
          ${imgType}
        </div>
        <div class="card__body">
          <h3 class="card__name">${site.name}<span class="card__arrow" aria-hidden="true">↗</span></h3>
          <p class="card__tagline">${site.tagline}</p>
          <div class="card__foot">
            ${techniques.map(t => `<span class="tag tag--motion">${TECH_LABEL[t] || t}</span>`).join('')}
            <span class="card__region">${regionLabel(site.region)}</span>
          </div>
        </div>
      </button>`;
  }

  function render() {
    const grid = $('#grid');
    const clinicalGrid = $('#clinical-grid');
    const clinicalSection = $('#clinical-section');
    const emptySlot = $('#empty-slot');
    const list = filtered();
    const counter = $('#result-count');

    const emptyMsg = '<p class="empty">No landing pages match those filters. Try “Any motion” or “All regions”.</p>';

    if (!list.length) {
      grid.innerHTML = emptyMsg;
      if (clinicalGrid) clinicalGrid.innerHTML = '';
      if (clinicalSection) clinicalSection.hidden = true;
      if (emptySlot) emptySlot.hidden = false;
      counter.textContent = '0 pages';
      return;
    }
    if (emptySlot) emptySlot.hidden = true;

    const order = { top: 0, strong: 1, watch: 2 };
    const sortFn = state.sort === 'curated'
      ? (a, b) => order[a.tier] - order[b.tier]
      : (a, b) => a.name.localeCompare(b.name);

    // The clinical cohort always renders into its own section, whatever the
    // filters are — so it stays visible on first load instead of sitting at
    // grid positions 11-13, 28-32 and 45-48. Indices are resolved against the
    // full SITES array, so openPanel() works identically from either grid.
    const clinicalItems = list.filter(s => s.cluster === 'clinical').sort(sortFn);
    const brandItems = list.filter(s => s.cluster !== 'clinical').sort(sortFn);

    const indexMap = {};
    const clinicalCards = [];
    const tag = (site) => {
      indexMap[site.id] = site;
      return SITES.indexOf(site);
    };

    const brandHTML = brandItems.map(s => {
      const idx = tag(s);
      return cardHTML(s, idx);
    }).join('');
    grid.innerHTML = brandHTML || (clinicalItems.length
      ? '<p class="empty">All matching pages are in the clinical section below.</p>'
      : '');

    if (clinicalGrid && clinicalSection) {
      clinicalGrid.innerHTML = clinicalItems.map(s => {
        const idx = tag(s);
        return cardHTML(s, idx);
      }).join('');
      clinicalSection.hidden = clinicalItems.length === 0;
    }

    // stash both rendered lists for the panel to resolve indices against
    grid._rendered = brandItems;
    if (clinicalGrid) clinicalGrid._rendered = clinicalItems;

    const total = brandItems.length + clinicalItems.length;
    counter.textContent = `${total} page${total === 1 ? '' : 's'}`;

    const wireCovers = (root) => {
      $$('.card__media img', root).forEach(img => {
        const cover = img.parentNode.querySelector('.card__cover');
        if (cover) cover.style.display = 'none';
        img.addEventListener('error', () => { img.remove(); if (cover) cover.style.display = ''; });
      });
    };
    wireCovers(grid);
    if (clinicalGrid) wireCovers(clinicalGrid);

    observeCards();

    // Failsafe: if an observer callback never fires for a card (some mobile
    // browsers pause IO for offscreen content, and bfcache restores can skip
    // it entirely), force it visible rather than leave a blank section.
    clearTimeout(revealTimer);
    revealTimer = setTimeout(() => {
      $$('.card:not(.is-in)').forEach(c => c.classList.add('is-in'));
    }, 1200);
  }

  /* ---------------------------------------------------------- reveal */

  let io;
  let revealTimer;
  function observeCards() {
    if (!canAnimate) {
      // No animation: cards are already visible by default, just make sure
      // any previously hidden state is cleared.
      document.documentElement.classList.remove('js-anim');
      $$('.card').forEach(c => c.classList.add('is-in'));
      return;
    }
    document.documentElement.classList.add('js-anim');
    if (io) io.disconnect();
    io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const delay = Math.min(Number(el.dataset.stagger || 0), 340);
          setTimeout(() => el.classList.add('is-in'), delay);
          io.unobserve(el);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });

    $$('.card').forEach((card, i) => {
      card.dataset.stagger = String((i % 4) * 55);
      io.observe(card);
    });
  }

  /* ---------------------------------------------------------- panel */

  const panel = $('#panel');
  let lastFocus = null;

  function openPanel(index) {
    const site = SITES[Number(index)];
    if (!site) return;
    lastFocus = document.activeElement;

    const c1 = (site.palette && site.palette[0]) || '#e9c4c7';

    const media = site.image
      ? `<img src="${site.image}" alt="${site.name} — visual reference"
             onerror="this.remove();document.getElementById('panel-cover').style.display='grid';">
         <div class="panel__cover" id="panel-cover" aria-hidden="true" style="--c1:${c1};display:none"><span>${site.name}</span></div>`
      : `<div class="panel__cover" id="panel-cover" style="--c1:${c1}"><span>${site.name}</span></div>`;

    const swatches = (site.palette || []).map(hex =>
      `<span class="swatch" style="background:${hex}" data-hex="${hex}"></span>`
    ).join('');

    const stack = (site.stack || []).map(s => `<span>${s}</span>`).join('');

    const techniqueTags = (site.techniques || []).map(t =>
      `<span class="tag tag--motion">${TECH_LABEL[t] || t}</span>`
    ).join('');

    const awards = (site.awards || []).map(a => `<span class="tag">${a}</span>`).join('');

    const links = (site.links || [{ label: 'Live site', url: site.url }]).map(l =>
      `<a href="${l.url}" target="_blank" rel="noopener noreferrer">
         <span>${l.label}</span><span>${hostOf(l.url)} ↗</span>
       </a>`
    ).join('');

    const isNG = site.region === 'Nigeria' || /Nigeri/.test(site.basedIn || '');

    $('#panel-scroll').innerHTML = `
      <p class="eyebrow panel__eyebrow">
        ${TIER_LABEL[site.tier]} ${site.cluster === 'clinical' ? ' · Clinical' : ''} ${isNG ? ' · Nigeria / African' : ''} ${site.year ? ' · ' + site.year : ''}
      </p>
      <h2 class="panel__title" id="panel-title">${site.name}</h2>
      <p class="panel__tagline">${site.tagline}</p>

      <div class="panel__meta">
        <span class="tag">${regionLabel(site.region)}</span>
        <span class="tag">${site.platform}</span>
        ${site.status !== 'live' ? `<span class="tag">Status: ${site.status}</span>` : ''}
        ${awards}
      </div>

      <div class="panel__actions">
        <a class="btn" href="${site.url}" target="_blank" rel="noopener noreferrer">Visit site ↗</a>
        ${site.links && site.links[1] ? `<a class="btn btn--ghost" href="${site.links[1].url}" target="_blank" rel="noopener noreferrer">${site.links[1].label} ↗</a>` : ''}
      </div>

      <div class="panel__section panel__section--hero">
        <h3>Why it beats the benchmark</h3>
        <p>${site.teardown}</p>
      </div>

      <div class="panel__section">
        <h3>Motion &amp; interaction</h3>
        <p>${site.motion}</p>
        <div class="stacklist" style="margin-top:.7rem">${techniqueTags}</div>
      </div>

      <div class="panel__section">
        <h3>Art direction</h3>
        <p>${site.art}</p>
        ${swatches ? `<div class="swatches">${swatches}</div>` : ''}
      </div>

      <div class="panel__section">
        <h3>Copy &amp; voice</h3>
        <p>${site.copy}</p>
      </div>

      <div class="panel__section">
        <h3>Build notes</h3>
        <p>${site.teardown && site.buildNotes ? site.buildNotes : ''}</p>
        <div class="stacklist" style="margin-top:.7rem">${stack}</div>
        ${site.status === 'offline' || site.status === 'intermittent' || site.status === 'archived' || site.status === 'redirected'
          ? `<div class="warn"><strong>Verification note:</strong> ${
              site.status === 'offline' ? 'This site was returning an error when checked (Dec 2026) — use the archived award entry as your reference.'
              : site.status === 'intermittent' ? 'This site failed to load on one check and may be unstable — screenshots on the award entry are the reliable reference.'
              : site.status === 'archived' ? 'This brand site no longer resolves to the original design — the award archive is the surviving record.'
              : 'This domain now redirects or has changed owner — see the links for what is live today.'
            }</div>`
          : ''}
      </div>

      <div class="panel__section">
        <h3>Sources &amp; references</h3>
        <div class="panel__links">${links}</div>
      </div>
    `;

    // media note
    const note = $('#panel-note');
    note.textContent = site.imageNote || '';
    note.style.display = site.imageNote ? '' : 'none';

    // swap media
    const mediaWrap = $('.panel__media');
    const oldImg = mediaWrap.querySelector('img');
    if (oldImg) oldImg.remove();
    const oldCover = mediaWrap.querySelector('.panel__cover');
    if (oldCover) oldCover.remove();

    mediaWrap.insertAdjacentHTML('afterbegin', media);

    const img = mediaWrap.querySelector('img');
    if (img) {
      img.addEventListener('error', () => {
        img.remove();
        const cov = mediaWrap.querySelector('.panel__cover');
        if (cov) cov.style.display = 'grid';
      });
      // when it loads, hide the placeholder cover
      if (img.complete && img.naturalWidth) {
        const cov = mediaWrap.querySelector('.panel__cover');
        if (cov) cov.style.display = 'none';
      } else {
        img.addEventListener('load', () => {
          const cov = mediaWrap.querySelector('.panel__cover');
          if (cov) cov.style.display = 'none';
        });
      }
    }

    panel.classList.add('is-open');
    panel.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
    $('#panel-scroll').scrollTop = 0;

    setTimeout(() => $('#panel-close').focus(), 60);
  }

  function closePanel() {
    panel.classList.remove('is-open');
    panel.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-locked');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function wirePanel() {
    ['#grid', '#clinical-grid'].forEach(sel => {
      const el = $(sel);
      if (!el) return;
      el.addEventListener('click', (e) => {
        const card = e.target.closest('.card');
        if (card) openPanel(card.dataset.index);
      });
    });

    const reset = $('#reset-filters');
    if (reset) reset.addEventListener('click', () => {
      state.tier = 'all'; state.cluster = 'all'; state.region = 'all'; state.tech = 'all';
      $$('.chip').forEach(c => c.setAttribute('aria-pressed', String(c.dataset.value === 'all')));
      render();
    });
    $('#panel-close').addEventListener('click', closePanel);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && panel.classList.contains('is-open')) closePanel();
    });
  }

  /* ---------------------------------------------------------- header reveal */

  function wireReveals() {
    if (!('IntersectionObserver' in window) || reduceMotion) {
      $$('[data-reveal]').forEach(el => el.classList.add('is-in'));
      return;
    }
    const ro = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); ro.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    $$('[data-reveal]').forEach(el => ro.observe(el));
  }

  /* ---------------------------------------------------------- motion lab */

  function wireLab() {
    // 1. magnetic button
    const magnet = $('#magnet');
    if (magnet) {
      const stage = magnet.parentNode;
      stage.addEventListener('pointermove', (e) => {
        if (reduceMotion) return;
        const r = stage.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
        const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        magnet.style.transform = `translate(${dx * 26}px, ${dy * 26}px) scale(1.06)`;
      });
      stage.addEventListener('pointerleave', () => { magnet.style.transform = ''; });
    }

    // 2. split-text reveal
    const split = $('#split');
    if (split) {
      const text = split.dataset.text || split.textContent;
      split.innerHTML = text.split(' ').map(w => `<span>${w}</span>`).join(' ');
      const spans = $$('span', split);
      const run = () => {
        spans.forEach((s, i) => { s.style.animationDelay = `${i * 70}ms`; });
        split.classList.remove('is-run');
        void split.offsetWidth;
        split.classList.add('is-run');
      };
      new IntersectionObserver((en) => { if (en[0].isIntersecting) run(); },
        { threshold: 0.4 }).observe(split);
      split.addEventListener('click', run);
      split.style.cursor = 'pointer';
    }

    // 3. tilt card
    const tilt = $('#tilt');
    if (tilt) {
      const stage = tilt.parentNode;
      stage.addEventListener('pointermove', (e) => {
        if (reduceMotion) return;
        const r = stage.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        tilt.style.transform = `perspective(600px) rotateY(${px * 22}deg) rotateX(${-py * 22}deg)`;
      });
      stage.addEventListener('pointerleave', () => { tilt.style.transform = ''; });
    }

    // 4. cursor blob
    const blobStage = $('#blobstage');
    if (blobStage) {
      const blob = $('.blob', blobStage);
      blobStage.addEventListener('pointermove', (e) => {
        const r = blobStage.getBoundingClientRect();
        blob.style.transform = `translate(${e.clientX - r.left - 27}px, ${e.clientY - r.top - 27}px)`;
      });
    }

    // 5. scroll-progress (in-page)
    const fill = $('#progress-fill');
    const num = $('#progress-num');
    if (fill) {
      const onScroll = () => {
        const h = document.documentElement.scrollHeight - window.innerHeight;
        const p = h > 0 ? Math.min(1, window.scrollY / h) : 0;
        fill.style.width = `${Math.max(4, p * 100)}%`;
        if (num) num.textContent = String(Math.round(p * 100)).padStart(2, '0');
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }
  }

  /* ------------------------------------------------- derived stats */

  // Keep headline numbers honest by deriving them from the data instead of
  // hand-editing five places every time an entry is added.
  function syncStats() {
    const african = SITES.filter(s => s.region === 'Nigeria' || s.region === 'Pan-African');
    const nigerian = SITES.filter(s => s.region === 'Nigeria');
    // "Award winners" means Awwwards specifically — that is what the label has
    // always counted. CSSDA / CSS Winner / Siteinspire listings are not the same claim.
    const awards = SITES.filter(s => (s.awards || []).some(a => /awwwards/i.test(a)));
    const clinical = SITES.filter(s => s.cluster === 'clinical');
    const countries = new Set(SITES.map(s => s.country).filter(Boolean));

    const set = (sel, v) => { const el = $(sel); if (el) el.textContent = String(v); };
    set('#stat-total', SITES.length);
    set('#stat-awards', awards.length);
    set('#stat-african', african.length);
    set('#stat-clinical', clinical.length);

    const afLabel = $('#stat-african-label');
    if (afLabel) afLabel.textContent = `African · ${nigerian.length} Nigeria-based`;

    const foot = $('#footer-counts');
    if (foot) foot.textContent =
      `${SITES.length} landing pages · ${countries.size} countries · ${african.length} African / Nigerian · ${clinical.length} clinical`;

    const rc = $('#result-count');
    if (rc) rc.textContent = `${SITES.length} pages`;

    // keep the "N patterns worth stealing" headline in step with the cards
    const noteCount = document.querySelectorAll('.notes .note').length;
    const title = $('.insights__title');
    if (title && noteCount) {
      const words = ['Zero','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve'];
      const word = words[noteCount] || String(noteCount);
      title.innerHTML = `${word} patterns worth <em>stealing</em>`;
    }
  }

  /* ---------------------------------------------------------- boot */

  function boot() {
    syncStats();
    buildFilters();
    render();
    wirePanel();
    wireReveals();
    wireLab();

    const year = $('#year');
    if (year) year.textContent = new Date().getFullYear();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
