import { WPTheme } from '../api/themes';
import { ShadcnTheme, SHADCN_THEMES } from './shadcn-themes';

interface MatchedTheme {
  shadcn: ShadcnTheme;
  reason: string;
}

export function matchShadcnTheme(wpTheme: WPTheme): MatchedTheme {
  const tags = Object.keys(wpTheme.tags || {});
  const name = wpTheme.name.toLowerCase();

  // Gaming/entertainment themes - typically red/black
  if (name.includes('gaming') || name.includes('game') || name.includes('esport') ||
      tags.includes('entertainment') || name.includes('sports')) {
    return { shadcn: SHADCN_THEMES.find(t => t.name === 'red')!, reason: 'Gaming/sports → Bold Red' };
  }
  // Dark/tech themes
  if (name.includes('dark') || name.includes('developer') || name.includes('developer') || name.includes('tech')) {
    return { shadcn: SHADCN_THEMES.find(t => t.name === 'zinc')!, reason: 'Dark/tech → Zinc' };
  }
  if (tags.includes('minimal') || name.includes('minimal')) {
    return { shadcn: SHADCN_THEMES.find(t => t.name === 'zinc')!, reason: 'Minimal style → Zinc neutral palette' };
  }
  if (tags.includes('portfolio') || tags.includes('photography') || name.includes('creative')) {
    return { shadcn: SHADCN_THEMES.find(t => t.name === 'violet')!, reason: 'Creative/portfolio → Violet accents' };
  }
  if (tags.includes('e-commerce') || tags.includes('woocommerce')) {
    return { shadcn: SHADCN_THEMES.find(t => t.name === 'blue')!, reason: 'E-commerce needs trust → Blue' };
  }
  if (tags.includes('business') || tags.includes('corporate')) {
    return { shadcn: SHADCN_THEMES.find(t => t.name === 'slate')!, reason: 'Professional business → Slate' };
  }
  if (tags.includes('blog') || tags.includes('news') || tags.includes('magazine')) {
    return { shadcn: SHADCN_THEMES.find(t => t.name === 'neutral')!, reason: 'Content-focused → Neutral' };
  }
  if (tags.includes('nature') || name.includes('eco') || name.includes('green')) {
    return { shadcn: SHADCN_THEMES.find(t => t.name === 'green')!, reason: 'Nature/eco → Green' };
  }
  if (tags.includes('developer') || name.includes('developer') || name.includes('developer')) {
    return { shadcn: SHADCN_THEMES.find(t => t.name === 'rose')!, reason: 'Food/lifestyle → Rose' };
  }
  return { shadcn: SHADCN_THEMES.find(t => t.name === 'blue')!, reason: 'Versatile professional choice' };
}

export function generateUnifiedPickerHTML(themes: WPTheme[], serverPort: number): string {
  const themesJson = JSON.stringify(themes.map(t => ({
    slug: t.slug,
    name: t.name,
    screenshot_url: t.screenshot_url,
    preview_url: t.preview_url,
    short_description: t.short_description,
    rating: t.rating,
    active_installs: t.active_installs,
    tags: t.tags || {}
  })));

  const shadcnJson = JSON.stringify(SHADCN_THEMES);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Theme Picker | Velocity Builder</title>
  <style>
    :root {
      --bg: #0f172a;
      --card-bg: #1e293b;
      --text: #f8fafc;
      --text-muted: #94a3b8;
      --accent: #3b82f6;
      --border: #334155;
      --success: #22c55e;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      min-height: 100vh;
    }

    #step1 { padding: 1.5rem; }
    #step2 { display: none; }

    header { text-align: center; margin-bottom: 1.5rem; }
    header h1 {
      font-size: 1.75rem;
      font-weight: 700;
      background: linear-gradient(135deg, var(--accent), #a855f7);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    header p { color: var(--text-muted); font-size: 0.95rem; }

    /* Search & Filters */
    .controls {
      max-width: 1600px;
      margin: 0 auto 1.5rem;
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
      align-items: center;
    }
    .search-box {
      flex: 1;
      min-width: 250px;
      position: relative;
    }
    .search-box input {
      width: 100%;
      padding: 0.75rem 1rem 0.75rem 2.5rem;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: var(--card-bg);
      color: var(--text);
      font-size: 0.95rem;
    }
    .search-box input:focus { outline: none; border-color: var(--accent); }
    .search-box svg {
      position: absolute;
      left: 0.75rem;
      top: 50%;
      transform: translateY(-50%);
      width: 18px;
      height: 18px;
      color: var(--text-muted);
    }
    .tabs {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
    }
    .tab {
      padding: 0.5rem 1rem;
      border-radius: 6px;
      border: 1px solid var(--border);
      background: transparent;
      color: var(--text-muted);
      font-size: 0.85rem;
      cursor: pointer;
      transition: all 0.2s;
    }
    .tab:hover { border-color: var(--text-muted); }
    .tab.active { background: var(--accent); border-color: var(--accent); color: white; }

    .theme-count {
      color: var(--text-muted);
      font-size: 0.85rem;
      margin-left: auto;
    }

    /* Grid */
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 1rem;
      max-width: 1600px;
      margin: 0 auto;
    }
    .card {
      background: var(--card-bg);
      border-radius: 10px;
      border: 1px solid var(--border);
      overflow: hidden;
      cursor: pointer;
      transition: transform 0.2s, box-shadow 0.2s, border-color 0.2s;
    }
    .card:hover {
      transform: translateY(-3px);
      box-shadow: 0 12px 24px rgba(0, 0, 0, 0.3);
      border-color: var(--accent);
    }
    .card img {
      width: 100%;
      height: 160px;
      object-fit: cover;
      object-position: top;
      background: #374151;
    }
    .card-body { padding: 0.75rem; }
    .card h3 { font-size: 0.9rem; margin-bottom: 0.2rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .card-meta { font-size: 0.75rem; color: var(--text-muted); display: flex; gap: 0.5rem; }
    .stars { color: #fbbf24; }

    /* Loading */
    .loading {
      text-align: center;
      padding: 2rem;
      color: var(--text-muted);
    }
    .spinner {
      width: 24px;
      height: 24px;
      border: 3px solid var(--border);
      border-top-color: var(--accent);
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
      margin: 0 auto 0.5rem;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    /* Step 2: Comparison */
    .comparison {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.5rem;
      max-width: 1200px;
      margin: 0 auto;
      padding: 1.5rem;
    }
    @media (max-width: 900px) { .comparison { grid-template-columns: 1fr; } }

    .panel {
      background: var(--card-bg);
      border-radius: 12px;
      border: 1px solid var(--border);
      overflow: hidden;
    }
    .panel-header {
      padding: 0.75rem 1rem;
      border-bottom: 1px solid var(--border);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .panel-header h2 { font-size: 1rem; }
    .badge {
      background: rgba(59, 130, 246, 0.2);
      color: var(--accent);
      padding: 0.2rem 0.6rem;
      border-radius: 9999px;
      font-size: 0.7rem;
      font-weight: 500;
    }
    .badge.matched { background: rgba(34, 197, 94, 0.2); color: var(--success); }
    .panel-body { padding: 1rem; }
    .wp-preview img { width: 100%; border-radius: 6px; margin-bottom: 0.75rem; }
    .wp-info h3 { margin-bottom: 0.25rem; font-size: 1rem; }
    .wp-info p { color: var(--text-muted); font-size: 0.85rem; line-height: 1.4; }

    .match-reason {
      margin-top: 0.75rem;
      padding: 0.75rem;
      background: rgba(34, 197, 94, 0.1);
      border-radius: 6px;
      border-left: 3px solid var(--success);
      font-size: 0.8rem;
      color: var(--text-muted);
    }
    .match-reason strong { color: var(--success); }

    .shadcn-preview { border-radius: 6px; padding: 1rem; margin-bottom: 0.75rem; }
    .shadcn-card { border-radius: 6px; padding: 0.75rem; box-shadow: 0 2px 6px rgba(0,0,0,0.15); }
    .shadcn-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem; }
    .shadcn-title { font-weight: 600; font-size: 0.85rem; }
    .shadcn-btn { padding: 0.4rem 1rem; border-radius: 5px; font-size: 0.75rem; font-weight: 500; border: none; }
    .shadcn-input { width: 100%; padding: 0.5rem; border-radius: 5px; font-size: 0.8rem; border: 1px solid; margin-bottom: 0.5rem; }
    .shadcn-muted { font-size: 0.75rem; }

    .color-row { display: flex; gap: 0.4rem; margin-top: 0.75rem; }
    .color-swatch { width: 28px; height: 28px; border-radius: 5px; border: 2px solid var(--border); }

    .theme-selector { margin-top: 0.75rem; }
    .theme-selector label { display: block; font-size: 0.8rem; color: var(--text-muted); margin-bottom: 0.25rem; }
    .theme-selector select {
      width: 100%;
      padding: 0.5rem;
      border-radius: 5px;
      background: var(--bg);
      color: var(--text);
      border: 1px solid var(--border);
      font-size: 0.85rem;
    }

    .actions { display: flex; justify-content: center; gap: 1rem; padding: 1.5rem; }
    .btn {
      padding: 0.6rem 1.5rem;
      border-radius: 6px;
      font-size: 0.95rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }
    .btn-primary { background: var(--accent); color: white; border: none; }
    .btn-primary:hover { background: #1d4ed8; }
    .btn-secondary { background: transparent; color: var(--text-muted); border: 1px solid var(--border); }
    .btn-secondary:hover { border-color: var(--text-muted); }
    .btn:disabled { opacity: 0.5; cursor: not-allowed; }

    .success-banner {
      display: none;
      position: fixed;
      top: 0; left: 0; right: 0;
      padding: 1rem;
      background: var(--success);
      color: white;
      text-align: center;
      font-weight: 600;
      z-index: 100;
    }
    .success-banner.show { display: block; }
  </style>
</head>
<body>
  <div id="success-banner" class="success-banner"></div>

  <!-- Step 1 -->
  <div id="step1">
    <header>
      <h1>Theme Picker</h1>
      <p>Choose a WordPress landing page theme</p>
    </header>

    <div class="controls">
      <div class="search-box">
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
        <input type="text" id="search-input" placeholder="Search themes...">
      </div>
      <div class="tabs">
        <button class="tab active" data-browse="popular">Popular</button>
        <button class="tab" data-browse="new">New</button>
        <button class="tab" data-browse="featured">Featured</button>
        <button class="tab" data-tag="blog">Blog</button>
        <button class="tab" data-tag="business">Business</button>
        <button class="tab" data-tag="portfolio">Portfolio</button>
        <button class="tab" data-tag="e-commerce">E-commerce</button>
      </div>
      <span class="theme-count" id="theme-count"></span>
    </div>

    <div class="grid" id="wp-grid"></div>
    <div class="loading" id="loading" style="display: none;">
      <div class="spinner"></div>
      <span>Loading more themes...</span>
    </div>
  </div>

  <!-- Step 2 -->
  <div id="step2">
    <header style="padding: 1.5rem 1.5rem 0;">
      <h1>Theme Picker</h1>
      <p>Review your matched themes</p>
    </header>

    <div class="comparison">
      <div class="panel">
        <div class="panel-header">
          <h2>Landing Page</h2>
          <span class="badge">WordPress</span>
        </div>
        <div class="panel-body">
          <div class="wp-preview"><img id="wp-screenshot" src="" alt=""></div>
          <div class="wp-info">
            <h3 id="wp-name"></h3>
            <p id="wp-description"></p>
          </div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-header">
          <h2>React Theme</h2>
          <span class="badge matched">Auto-matched</span>
        </div>
        <div class="panel-body">
          <div class="shadcn-preview" id="shadcn-preview">
            <div class="shadcn-card" id="shadcn-card">
              <div class="shadcn-header">
                <span class="shadcn-title" id="shadcn-title">Card Title</span>
                <button class="shadcn-btn" id="shadcn-btn">Button</button>
              </div>
              <input class="shadcn-input" id="shadcn-input" value="Input field" readonly>
              <p class="shadcn-muted" id="shadcn-muted">Muted text</p>
            </div>
          </div>
          <div class="color-row" id="color-swatches"></div>
          <div class="match-reason"><strong>Match:</strong> <span id="match-reason"></span></div>
          <div class="theme-selector">
            <label>Or choose different:</label>
            <select id="theme-select"></select>
          </div>
        </div>
      </div>
    </div>

    <div class="actions">
      <button class="btn btn-secondary" onclick="goBack()">← Back</button>
      <button class="btn btn-primary" id="confirm-btn" onclick="confirmSelection()">Confirm & Generate</button>
    </div>
  </div>

  <script>
    const serverPort = ${serverPort};
    let wpThemes = ${themesJson};
    const shadcnThemes = ${shadcnJson};

    let selectedWP = null;
    let selectedShadcn = null;
    let matchReason = '';
    let currentPage = 1;
    let currentBrowse = 'popular';
    let currentTag = '';
    let currentSearch = '';
    let isLoading = false;
    let hasMore = true;

    const grid = document.getElementById('wp-grid');
    const loading = document.getElementById('loading');
    const countEl = document.getElementById('theme-count');

    // Initial render
    renderThemes(wpThemes);
    updateCount(wpThemes.length);

    // Populate shadcn dropdown
    const select = document.getElementById('theme-select');
    shadcnThemes.forEach(t => {
      const opt = document.createElement('option');
      opt.value = t.name;
      opt.textContent = t.label;
      select.appendChild(opt);
    });
    select.onchange = () => {
      const theme = shadcnThemes.find(t => t.name === select.value);
      if (theme) { selectedShadcn = theme; updateShadcnPreview(theme); }
    };

    // Tab clicks
    document.querySelectorAll('.tab').forEach(tab => {
      tab.onclick = () => {
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        currentPage = 1;
        hasMore = true;
        grid.innerHTML = '';
        wpThemes = [];

        if (tab.dataset.browse) {
          currentBrowse = tab.dataset.browse;
          currentTag = '';
        } else if (tab.dataset.tag) {
          currentTag = tab.dataset.tag;
          currentBrowse = 'popular';
        }
        currentSearch = '';
        document.getElementById('search-input').value = '';
        loadThemes();
      };
    });

    // Search
    let searchTimeout;
    document.getElementById('search-input').oninput = (e) => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => {
        currentSearch = e.target.value.trim();
        currentPage = 1;
        hasMore = true;
        grid.innerHTML = '';
        wpThemes = [];
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        loadThemes();
      }, 300);
    };

    // Infinite scroll
    window.onscroll = () => {
      if (isLoading || !hasMore) return;
      if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 500) {
        loadThemes();
      }
    };

    async function loadThemes() {
      if (isLoading) return;
      isLoading = true;
      loading.style.display = 'block';

      try {
        const params = new URLSearchParams({
          page: currentPage.toString(),
          browse: currentBrowse,
        });
        if (currentTag) params.set('tag', currentTag);
        if (currentSearch) params.set('search', currentSearch);

        const res = await fetch('http://localhost:' + serverPort + '/themes?' + params);
        const data = await res.json();

        if (data.themes && data.themes.length > 0) {
          wpThemes = [...wpThemes, ...data.themes];
          renderThemes(data.themes, true);
          currentPage++;
          updateCount(wpThemes.length);
        }
        if (!data.themes || data.themes.length < 50) {
          hasMore = false;
        }
      } catch (err) {
        console.error('Failed to load themes:', err);
      }

      isLoading = false;
      loading.style.display = 'none';
    }

    function renderThemes(themes, append = false) {
      if (!append) grid.innerHTML = '';
      themes.forEach(theme => {
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = \`
          <img src="\${theme.screenshot_url}" alt="\${theme.name}" loading="lazy"
               onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22160%22><rect fill=%22%231f2937%22 width=%22400%22 height=%22160%22/><text x=%2250%%22 y=%2250%%22 fill=%22%236b7280%22 text-anchor=%22middle%22 dy=%22.3em%22 font-family=%22sans-serif%22>No Preview</text></svg>'">
          <div class="card-body">
            <h3>\${theme.name}</h3>
            <div class="card-meta">
              <span class="stars">\${renderStars(theme.rating)}</span>
              <span>\${formatInstalls(theme.active_installs)}</span>
            </div>
          </div>
        \`;
        card.onclick = () => selectWPTheme(theme);
        grid.appendChild(card);
      });
    }

    function updateCount(count) {
      countEl.textContent = count + ' themes';
    }

    async function selectWPTheme(theme) {
      selectedWP = theme;

      // Show step 2 immediately with loading state
      document.getElementById('wp-screenshot').src = theme.screenshot_url;
      document.getElementById('wp-name').textContent = theme.name;
      document.getElementById('wp-description').textContent = theme.short_description || '';
      document.getElementById('match-reason').textContent = 'Analyzing screenshot colors...';
      document.getElementById('step1').style.display = 'none';
      document.getElementById('step2').style.display = 'block';
      window.scrollTo(0, 0);

      // Use visual color matching via server
      try {
        const res = await fetch('http://localhost:' + serverPort + '/analyze-theme', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ screenshotUrl: theme.screenshot_url, themeName: theme.name })
        });
        const data = await res.json();

        if (data.success && data.matchedTheme) {
          selectedShadcn = shadcnThemes.find(t => t.name === data.matchedTheme) || shadcnThemes[0];
          matchReason = data.reason;
          if (data.extractedColors) {
            matchReason += ' | Colors: ' + data.extractedColors.slice(0, 3).join(', ');
          }
        } else {
          // Fallback to keyword matching
          const match = matchShadcnTheme(theme);
          selectedShadcn = match.theme;
          matchReason = match.reason + ' (fallback)';
        }
      } catch (err) {
        // Fallback to keyword matching on error
        const match = matchShadcnTheme(theme);
        selectedShadcn = match.theme;
        matchReason = match.reason + ' (fallback)';
      }

      document.getElementById('match-reason').textContent = matchReason;
      select.value = selectedShadcn.name;
      updateShadcnPreview(selectedShadcn);
    }

    function updateShadcnPreview(theme) {
      const preview = document.getElementById('shadcn-preview');
      const card = document.getElementById('shadcn-card');
      preview.style.background = theme.colors.muted;
      card.style.background = theme.colors.card;
      card.style.color = theme.colors.cardForeground;
      document.getElementById('shadcn-title').style.color = theme.colors.foreground;
      document.getElementById('shadcn-btn').style.background = theme.colors.primary;
      document.getElementById('shadcn-btn').style.color = theme.colors.primaryForeground;
      const input = document.getElementById('shadcn-input');
      input.style.background = theme.colors.background;
      input.style.borderColor = theme.colors.border;
      input.style.color = theme.colors.foreground;
      document.getElementById('shadcn-muted').style.color = theme.colors.mutedForeground;

      document.getElementById('color-swatches').innerHTML = \`
        <div class="color-swatch" style="background:\${theme.colors.primary}" title="Primary"></div>
        <div class="color-swatch" style="background:\${theme.colors.secondary}" title="Secondary"></div>
        <div class="color-swatch" style="background:\${theme.colors.accent}" title="Accent"></div>
        <div class="color-swatch" style="background:\${theme.colors.muted}" title="Muted"></div>
        <div class="color-swatch" style="background:\${theme.colors.border}" title="Border"></div>
      \`;
    }

    function matchShadcnTheme(wpTheme) {
      const tags = Object.keys(wpTheme.tags || {});
      const name = wpTheme.name.toLowerCase();
      // Gaming/entertainment - red/black
      if (name.includes('gaming') || name.includes('game') || name.includes('esport') || name.includes('sports') || tags.includes('entertainment')) {
        return { theme: shadcnThemes.find(t => t.name === 'red'), reason: 'Gaming/sports → Red' };
      }
      // Dark/tech themes
      if (name.includes('dark') || name.includes('developer') || name.includes('tech')) {
        return { theme: shadcnThemes.find(t => t.name === 'zinc'), reason: 'Dark/tech → Zinc' };
      }
      if (tags.includes('minimal') || name.includes('minimal')) return { theme: shadcnThemes.find(t => t.name === 'zinc'), reason: 'Minimal → Zinc' };
      if (tags.includes('portfolio') || name.includes('creative')) return { theme: shadcnThemes.find(t => t.name === 'violet'), reason: 'Portfolio → Violet' };
      if (tags.includes('e-commerce')) return { theme: shadcnThemes.find(t => t.name === 'blue'), reason: 'E-commerce → Blue' };
      if (tags.includes('business')) return { theme: shadcnThemes.find(t => t.name === 'slate'), reason: 'Business → Slate' };
      if (tags.includes('blog') || tags.includes('news')) return { theme: shadcnThemes.find(t => t.name === 'neutral'), reason: 'Blog → Neutral' };
      if (name.includes('green') || name.includes('eco') || tags.includes('nature')) return { theme: shadcnThemes.find(t => t.name === 'green'), reason: 'Nature → Green' };
      return { theme: shadcnThemes.find(t => t.name === 'blue'), reason: 'Default → Blue' };
    }

    function goBack() {
      // Reset state
      selectedWP = null;
      selectedShadcn = null;
      matchReason = '';

      // Clear step 2 visuals
      document.getElementById('wp-screenshot').src = '';
      document.getElementById('wp-name').textContent = '';
      document.getElementById('wp-description').textContent = '';
      document.getElementById('match-reason').textContent = '';

      // Show step 1
      document.getElementById('step1').style.display = 'block';
      document.getElementById('step2').style.display = 'none';
    }

    async function confirmSelection() {
      const btn = document.getElementById('confirm-btn');
      btn.disabled = true;
      btn.textContent = 'Generating...';
      try {
        const res = await fetch('http://localhost:' + serverPort + '/confirm', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ wpSlug: selectedWP.slug, shadcnName: selectedShadcn.name })
        });
        const data = await res.json();
        if (data.success) {
          document.getElementById('success-banner').textContent = 'Done! ' + data.files.join(', ');
          document.getElementById('success-banner').classList.add('show');
        } else {
          alert('Error: ' + data.error);
          btn.disabled = false;
          btn.textContent = 'Confirm & Generate';
        }
      } catch (err) {
        alert('Connection failed');
        btn.disabled = false;
        btn.textContent = 'Confirm & Generate';
      }
    }

    function renderStars(r) { const s = Math.round(r/20); return '★'.repeat(s) + '☆'.repeat(5-s); }
    function formatInstalls(c) { return c >= 1e6 ? (c/1e6).toFixed(1)+'M' : c >= 1e3 ? Math.round(c/1e3)+'K' : c; }
  </script>
</body>
</html>`;
}
