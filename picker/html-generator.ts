import { WPTheme } from '../api/themes';
import { generateSpecMarkdown } from './spec-generator';

export function generatePickerHTML(themes: WPTheme[], serverPort?: number): string {
  // Only include specs data if not using server mode (for blob downloads)
  const specsData = serverPort ? [] : themes.map(theme => ({
    slug: theme.slug,
    spec: generateSpecMarkdown(theme),
  }));

  const slugsData = themes.map(t => t.slug);

  const headerText = serverPort
    ? 'Click a theme to write spec to your project folder'
    : 'Click a theme to download a Claude Code starter spec';

  const hintText = serverPort
    ? 'Click to select'
    : 'Click to download spec';

  const badgeText = serverPort ? 'Selected' : 'Downloaded';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>WP Theme Picker | Velocity Builder</title>
  <style>
    :root {
      --bg: #0f172a;
      --card-bg: #1e293b;
      --text: #f8fafc;
      --text-muted: #94a3b8;
      --accent: #3b82f6;
      --accent-hover: #2563eb;
      --star: #fbbf24;
      --border: #334155;
      --success: #22c55e;
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      min-height: 100vh;
      padding: 2rem;
    }

    header {
      text-align: center;
      margin-bottom: 3rem;
    }

    header h1 {
      font-size: 2.5rem;
      font-weight: 700;
      margin-bottom: 0.5rem;
      background: linear-gradient(135deg, var(--accent), #a855f7);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    header p {
      color: var(--text-muted);
      font-size: 1.1rem;
    }

    .status-banner {
      display: none;
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      padding: 1rem;
      background: var(--success);
      color: white;
      text-align: center;
      font-weight: 600;
      z-index: 100;
      animation: slideDown 0.3s ease;
    }

    .status-banner.show {
      display: block;
    }

    @keyframes slideDown {
      from { transform: translateY(-100%); }
      to { transform: translateY(0); }
    }

    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
      gap: 1.5rem;
      max-width: 1600px;
      margin: 0 auto;
    }

    .card {
      background: var(--card-bg);
      border-radius: 16px;
      border: 1px solid var(--border);
      overflow: hidden;
      cursor: pointer;
      transition: transform 0.2s, box-shadow 0.2s, border-color 0.2s;
      position: relative;
    }

    .card:hover {
      transform: translateY(-6px);
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
      border-color: var(--accent);
    }

    .card.selected {
      border-color: var(--success);
      pointer-events: none;
    }

    .card.selected::after {
      content: '${badgeText}';
      position: absolute;
      top: 12px;
      right: 12px;
      background: var(--success);
      color: white;
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
    }

    .card img {
      width: 100%;
      height: 220px;
      object-fit: cover;
      object-position: top;
      background: linear-gradient(135deg, #374151, #1f2937);
    }

    .card-body {
      padding: 1.5rem;
    }

    .card h2 {
      font-size: 1.25rem;
      font-weight: 600;
      margin-bottom: 0.75rem;
      color: var(--text);
    }

    .meta {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-bottom: 1rem;
      font-size: 0.9rem;
    }

    .stars {
      color: var(--star);
      letter-spacing: 1px;
    }

    .installs {
      color: var(--text-muted);
    }

    .installs strong {
      color: var(--success);
    }

    .description {
      font-size: 0.95rem;
      color: var(--text-muted);
      line-height: 1.6;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      min-height: 3.2em;
    }

    .tags {
      margin-top: 1rem;
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }

    .tag {
      background: rgba(59, 130, 246, 0.15);
      color: var(--accent);
      padding: 0.35rem 0.85rem;
      border-radius: 9999px;
      font-size: 0.8rem;
      font-weight: 500;
    }

    .download-hint {
      margin-top: 1.25rem;
      padding-top: 1rem;
      border-top: 1px solid var(--border);
      font-size: 0.85rem;
      color: var(--accent);
      display: flex;
      align-items: center;
      gap: 0.5rem;
      opacity: 0;
      transition: opacity 0.2s;
    }

    .download-hint svg {
      width: 16px;
      height: 16px;
    }

    .card:hover .download-hint {
      opacity: 1;
    }

    .footer {
      text-align: center;
      margin-top: 4rem;
      padding-top: 2rem;
      border-top: 1px solid var(--border);
      color: var(--text-muted);
      font-size: 0.9rem;
    }

    .footer a {
      color: var(--accent);
      text-decoration: none;
    }

    .footer a:hover {
      text-decoration: underline;
    }

    @media (max-width: 768px) {
      body { padding: 1rem; }
      header h1 { font-size: 1.75rem; }
      .grid { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <div id="status-banner" class="status-banner"></div>

  <header>
    <h1>WP Theme Picker</h1>
    <p>${headerText}</p>
  </header>

  <div class="grid">
    ${themes.map((theme, i) => `
      <div class="card" data-index="${i}" data-slug="${escapeHtml(theme.slug)}">
        <img
          src="${escapeHtml(theme.screenshot_url)}"
          alt="${escapeHtml(theme.name)} screenshot"
          loading="lazy"
          onerror="this.onerror=null;this.src='data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="220"><rect fill="#1f2937" width="400" height="220"/><text x="50%" y="50%" fill="#6b7280" text-anchor="middle" dy=".3em" font-family="sans-serif" font-size="14">No Preview Available</text></svg>')}'">
        <div class="card-body">
          <h2>${escapeHtml(theme.name)}</h2>
          <div class="meta">
            <span class="stars">${renderStars(theme.rating)}</span>
            <span class="installs"><strong>${formatInstalls(theme.active_installs)}</strong> installs</span>
          </div>
          <p class="description">${escapeHtml(theme.short_description || 'No description available.')}</p>
          <div class="tags">
            ${Object.keys(theme.tags || {}).slice(0, 4).map(tag =>
              `<span class="tag">${escapeHtml(tag.replace(/-/g, ' '))}</span>`
            ).join('')}
          </div>
          <div class="download-hint">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
            </svg>
            ${hintText}
          </div>
        </div>
      </div>
    `).join('')}
  </div>

  <footer class="footer">
    <p>Part of the <strong>Velocity Builder</strong> workflow</p>
    <p style="margin-top: 0.5rem;">
      <a href="https://wp-themes.com" target="_blank">Browse all themes on wp-themes.com</a>
    </p>
  </footer>

  <script>
    const serverPort = ${serverPort || 'null'};
    const specs = ${JSON.stringify(specsData)};
    const slugs = ${JSON.stringify(slugsData)};

    document.querySelectorAll('.card').forEach(card => {
      card.addEventListener('click', async () => {
        const index = parseInt(card.dataset.index);
        const slug = card.dataset.slug;

        if (serverPort) {
          // Server mode: POST to local server to write file
          card.style.opacity = '0.6';
          card.style.pointerEvents = 'none';

          try {
            const res = await fetch('http://localhost:' + serverPort + '/select', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ slug })
            });

            const data = await res.json();

            if (data.success) {
              card.classList.add('selected');
              showBanner('Spec written to: ' + data.filename + ' — You can close this tab');
            } else {
              card.style.opacity = '1';
              card.style.pointerEvents = 'auto';
              alert('Error: ' + (data.error || 'Unknown error'));
            }
          } catch (err) {
            card.style.opacity = '1';
            card.style.pointerEvents = 'auto';
            alert('Failed to connect to server. It may have closed.');
          }
        } else {
          // Download mode: blob download
          const { spec } = specs[index];
          downloadSpec(slug, spec);
          card.classList.add('selected');
        }
      });
    });

    function downloadSpec(slug, content) {
      const blob = new Blob([content], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = slug + '-claude-spec.md';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }

    function showBanner(message) {
      const banner = document.getElementById('status-banner');
      banner.textContent = message;
      banner.classList.add('show');
    }
  </script>
</body>
</html>`;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderStars(rating: number): string {
  const stars = Math.round(rating / 20);
  return '★'.repeat(stars) + '☆'.repeat(5 - stars);
}

function formatInstalls(count: number): string {
  if (count >= 1000000) return (count / 1000000).toFixed(1) + 'M';
  if (count >= 1000) return Math.round(count / 1000) + 'K';
  return count.toString();
}
