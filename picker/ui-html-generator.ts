import { ShadcnTheme, generateShadcnSpec } from './shadcn-themes';

export function generateUIPickerHTML(themes: ShadcnTheme[], serverPort?: number): string {
  const specsData = serverPort ? [] : themes.map(theme => ({
    name: theme.name,
    spec: generateShadcnSpec(theme),
  }));

  const headerText = serverPort
    ? 'Click a theme to write spec to your project folder'
    : 'Click a theme to download shadcn/ui config';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>shadcn/ui Theme Picker | Velocity Builder</title>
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
      background: linear-gradient(135deg, #a855f7, #ec4899);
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
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 1.5rem;
      max-width: 1400px;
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
      transform: translateY(-4px);
      box-shadow: 0 16px 32px rgba(0, 0, 0, 0.4);
      border-color: var(--accent);
    }

    .card.selected {
      border-color: var(--success);
      pointer-events: none;
    }

    .card.selected::after {
      content: 'Selected';
      position: absolute;
      top: 12px;
      right: 12px;
      background: var(--success);
      color: white;
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
      z-index: 10;
    }

    .preview {
      padding: 1.5rem;
      position: relative;
    }

    .preview-card {
      border-radius: 8px;
      padding: 1rem;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }

    .preview-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
    }

    .preview-title {
      font-weight: 600;
      font-size: 0.9rem;
    }

    .preview-btn {
      padding: 0.4rem 1rem;
      border-radius: 6px;
      font-size: 0.75rem;
      font-weight: 500;
      border: none;
    }

    .preview-content {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 0.75rem;
    }

    .preview-input {
      flex: 1;
      padding: 0.5rem;
      border-radius: 6px;
      font-size: 0.75rem;
      border-width: 1px;
      border-style: solid;
    }

    .preview-text {
      font-size: 0.75rem;
      opacity: 0.7;
    }

    .card-body {
      padding: 1.25rem;
      border-top: 1px solid var(--border);
    }

    .card h2 {
      font-size: 1.1rem;
      font-weight: 600;
      margin-bottom: 0.5rem;
      color: var(--text);
    }

    .style-badge {
      display: inline-block;
      background: rgba(168, 85, 247, 0.2);
      color: #a855f7;
      padding: 0.25rem 0.6rem;
      border-radius: 9999px;
      font-size: 0.7rem;
      font-weight: 500;
      margin-left: 0.5rem;
    }

    .color-swatches {
      display: flex;
      gap: 0.5rem;
      margin-top: 0.75rem;
    }

    .swatch {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      border: 2px solid var(--border);
    }

    .swatch-label {
      font-size: 0.7rem;
      color: var(--text-muted);
      margin-top: 0.5rem;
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
    <h1>shadcn/ui Theme Picker</h1>
    <p>${headerText}</p>
  </header>

  <div class="grid">
    ${themes.map((theme, i) => `
      <div class="card" data-index="${i}" data-name="${theme.name}">
        <div class="preview" style="background: ${theme.colors.muted}">
          <div class="preview-card" style="background: ${theme.colors.card}; color: ${theme.colors.cardForeground}">
            <div class="preview-header">
              <span class="preview-title" style="color: ${theme.colors.foreground}">Card Title</span>
              <button class="preview-btn" style="background: ${theme.colors.primary}; color: ${theme.colors.primaryForeground}">Button</button>
            </div>
            <div class="preview-content">
              <input class="preview-input" style="background: ${theme.colors.background}; border-color: ${theme.colors.border}; color: ${theme.colors.foreground}" value="Input field" readonly>
            </div>
            <p class="preview-text" style="color: ${theme.colors.mutedForeground}">Muted description text</p>
          </div>
        </div>
        <div class="card-body">
          <h2>
            ${theme.label}
            <span class="style-badge">${theme.style}</span>
          </h2>
          <div class="color-swatches">
            <div class="swatch" style="background: ${theme.colors.primary}" title="Primary"></div>
            <div class="swatch" style="background: ${theme.colors.secondary}" title="Secondary"></div>
            <div class="swatch" style="background: ${theme.colors.accent}" title="Accent"></div>
            <div class="swatch" style="background: ${theme.colors.muted}" title="Muted"></div>
            <div class="swatch" style="background: ${theme.colors.border}" title="Border"></div>
          </div>
          <p class="swatch-label">Primary · Secondary · Accent · Muted · Border</p>
        </div>
      </div>
    `).join('')}
  </div>

  <footer class="footer">
    <p>Part of the <strong>Velocity Builder</strong> workflow</p>
    <p style="margin-top: 0.5rem;">
      <a href="https://ui.shadcn.com/themes" target="_blank">Browse themes on shadcn/ui</a>
    </p>
  </footer>

  <script>
    const serverPort = ${serverPort || 'null'};
    const specs = ${JSON.stringify(specsData)};

    document.querySelectorAll('.card').forEach(card => {
      card.addEventListener('click', async () => {
        const index = parseInt(card.dataset.index);
        const name = card.dataset.name;

        if (serverPort) {
          card.style.opacity = '0.6';
          card.style.pointerEvents = 'none';

          try {
            const res = await fetch('http://localhost:' + serverPort + '/select-ui', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ name })
            });

            const data = await res.json();

            if (data.success) {
              card.classList.add('selected');
              showBanner('Theme spec written to: ' + data.filename + ' — You can close this tab');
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
          const { spec } = specs[index];
          downloadSpec(name, spec);
          card.classList.add('selected');
        }
      });
    });

    function downloadSpec(name, content) {
      const blob = new Blob([content], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'shadcn-' + name + '-theme.md';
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
