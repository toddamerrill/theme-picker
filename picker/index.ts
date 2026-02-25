import * as fs from 'fs-extra';
import * as path from 'path';
import * as os from 'os';
import * as http from 'http';
import { exec } from 'child_process';
import chalk from 'chalk';
import ora from 'ora';
import { queryThemes, WPTheme } from '../api/themes';
import { MOCK_THEMES } from '../api/mock-data';
import { generatePickerHTML } from './html-generator';
import { generateSpecMarkdown } from './spec-generator';
import { SHADCN_THEMES, ShadcnTheme, generateShadcnSpec } from './shadcn-themes';
import { generateUIPickerHTML } from './ui-html-generator';
import { generateUnifiedPickerHTML } from './unified-picker';
import { extractColorsFromScreenshot, matchColorsToTheme } from './color-extractor';

const DEMO_MODE = process.argv.includes('--demo') || process.argv.includes('-d');
const UI_THEMES_MODE = process.argv.includes('--ui-themes');
const SEPARATE_MODE = process.argv.includes('--separate');

function getOutputDir(): string | null {
  const idx = process.argv.findIndex(arg => arg === '--output' || arg === '-o');
  if (idx !== -1 && process.argv[idx + 1]) {
    return path.resolve(process.argv[idx + 1]);
  }
  return null;
}

// ─── WP Theme Picker ─────────────────────────────────────────────────────────

export async function runVisualPicker(): Promise<void> {
  // Check if UI themes only mode
  if (UI_THEMES_MODE) {
    await runUIThemePicker();
    return;
  }

  const outputDir = getOutputDir();

  // Use unified picker by default when --output is specified (unless --separate)
  if (outputDir && !SEPARATE_MODE) {
    await runUnifiedPicker(outputDir);
    return;
  }

  console.log('\n' + chalk.bgBlue.white.bold('                                          '));
  console.log(chalk.bgBlue.white.bold('   WP Theme Picker | Velocity Builder      '));
  console.log(chalk.bgBlue.white.bold('                                          ') + '\n');

  const spinner = ora('Fetching themes from WordPress.org...').start();

  let themes: WPTheme[];
  try {
    if (DEMO_MODE) {
      themes = MOCK_THEMES;
      spinner.succeed(`Loaded ${chalk.bold(themes.length)} themes ${chalk.yellow('(demo mode)')}`);
    } else {
      themes = await queryThemes({ browse: 'popular', per_page: 100 });
      spinner.succeed(`Fetched ${chalk.bold(themes.length)} themes from WordPress.org`);
    }
  } catch (err: any) {
    spinner.fail('Failed to fetch themes: ' + err.message);
    console.log(chalk.yellow('\n  Tip: Run with --demo flag to test with mock data'));
    console.log(chalk.gray('  npx tsx cli.ts --browse --demo\n'));
    process.exit(1);
  }

  if (outputDir) {
    await runWPServerMode(themes, outputDir);
  } else {
    await runWPDownloadMode(themes);
  }
}

async function runWPServerMode(themes: WPTheme[], outputDir: string): Promise<void> {
  await fs.ensureDir(outputDir);

  const htmlSpinner = ora('Starting theme picker server...').start();
  const port = await findAvailablePort(3456);
  const html = generatePickerHTML(themes, port);

  const server = http.createServer(async (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
      res.writeHead(200);
      res.end();
      return;
    }

    if (req.method === 'GET' && req.url === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(html);
      return;
    }

    if (req.method === 'POST' && req.url === '/select') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', async () => {
        try {
          const { slug } = JSON.parse(body);
          const theme = themes.find(t => t.slug === slug);

          if (!theme) {
            res.writeHead(404, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Theme not found' }));
            return;
          }

          const spec = generateSpecMarkdown(theme);
          const filename = `${slug}-claude-spec.md`;
          const filepath = path.join(outputDir, filename);

          await fs.writeFile(filepath, spec, 'utf-8');

          console.log('\n' + chalk.green('✓') + ` Spec written: ${chalk.cyan(filepath)}`);

          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: true, filename, filepath }));

          setTimeout(() => {
            console.log(chalk.gray('\nServer closed. Spec file is ready.\n'));
            server.close();
            process.exit(0);
          }, 500);
        } catch (err: any) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: err.message }));
        }
      });
      return;
    }

    res.writeHead(404);
    res.end('Not found');
  });

  server.listen(port, () => {
    htmlSpinner.succeed(`Theme picker running at ${chalk.cyan(`http://localhost:${port}`)}`);
    console.log('\n' + chalk.green('✓') + ' Opening in browser...\n');

    const openCmd = process.platform === 'darwin' ? 'open'
      : process.platform === 'win32' ? 'start' : 'xdg-open';
    exec(`${openCmd} http://localhost:${port}`);

    console.log(chalk.bold('Instructions:'));
    console.log(chalk.gray('  1. Browse the themes in your browser'));
    console.log(chalk.gray('  2. Click a theme card to select it'));
    console.log(chalk.gray(`  3. Spec will be written to: ${chalk.cyan(outputDir)}`));
    console.log(chalk.gray('  4. Server will close automatically after selection\n'));
    console.log(chalk.gray('Press Ctrl+C to cancel.\n'));
  });
}

async function runWPDownloadMode(themes: WPTheme[]): Promise<void> {
  const htmlSpinner = ora('Generating preview page...').start();

  const html = generatePickerHTML(themes);
  const tempDir = path.join(os.tmpdir(), 'wp-theme-picker');
  await fs.ensureDir(tempDir);
  const htmlPath = path.join(tempDir, 'picker.html');
  await fs.writeFile(htmlPath, html, 'utf-8');

  htmlSpinner.succeed('Preview page generated');
  console.log('\n' + chalk.green('✓') + ' Opening in browser...\n');

  const openCmd = process.platform === 'darwin' ? 'open'
    : process.platform === 'win32' ? 'start' : 'xdg-open';

  exec(`${openCmd} "${htmlPath}"`, (err) => {
    if (err) {
      console.log(chalk.yellow('  Could not open browser automatically.'));
      console.log(chalk.gray(`  Open this file manually: ${htmlPath}\n`));
    }
  });

  console.log(chalk.bold('Instructions:'));
  console.log(chalk.gray('  1. Browse the themes in your browser'));
  console.log(chalk.gray('  2. Click a theme card to download its spec file'));
  console.log(chalk.gray('  3. Open the .md file and copy the Claude Code prompt'));
  console.log(chalk.gray('  4. Paste into Claude Code to start building\n'));
  console.log(chalk.gray(`Preview file: ${htmlPath}`));
  console.log(chalk.gray('Press Ctrl+C to exit.\n'));
}

// ─── Unified Picker (WP + shadcn side-by-side) ───────────────────────────────

async function runUnifiedPicker(outputDir: string): Promise<void> {
  console.log('\n' + chalk.bgCyan.white.bold('                                          '));
  console.log(chalk.bgCyan.white.bold('   Theme Picker | Velocity Builder         '));
  console.log(chalk.bgCyan.white.bold('                                          ') + '\n');

  await fs.ensureDir(outputDir);

  const spinner = ora('Fetching themes from WordPress.org...').start();

  let themes: WPTheme[];
  try {
    if (DEMO_MODE) {
      themes = MOCK_THEMES;
      spinner.succeed(`Loaded ${chalk.bold(themes.length)} WP themes ${chalk.yellow('(demo mode)')}`);
    } else {
      themes = await queryThemes({ browse: 'popular', per_page: 100 });
      spinner.succeed(`Fetched ${chalk.bold(themes.length)} WP themes`);
    }
  } catch (err: any) {
    spinner.fail('Failed to fetch themes: ' + err.message);
    process.exit(1);
  }

  console.log(chalk.green('✓') + ` Loaded ${chalk.bold(SHADCN_THEMES.length)} shadcn/ui themes\n`);

  const htmlSpinner = ora('Starting unified picker...').start();
  const port = await findAvailablePort(3456);
  const html = generateUnifiedPickerHTML(themes, port);

  const server = http.createServer(async (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
      res.writeHead(200);
      res.end();
      return;
    }

    if (req.method === 'GET' && req.url === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(html);
      return;
    }

    // Themes endpoint for infinite scroll pagination
    if (req.method === 'GET' && req.url?.startsWith('/themes')) {
      const url = new URL(req.url, `http://localhost:${port}`);
      const page = parseInt(url.searchParams.get('page') || '1');
      const browse = url.searchParams.get('browse') || 'popular';
      const tag = url.searchParams.get('tag') || '';
      const search = url.searchParams.get('search') || '';

      try {
        let fetchedThemes: WPTheme[];

        if (DEMO_MODE) {
          // In demo mode, return mock data with simulated pagination
          fetchedThemes = MOCK_THEMES.slice((page - 1) * 50, page * 50);
        } else {
          // Build query params for WordPress.org API
          const queryParams: any = {
            per_page: 50,
            page
          };

          if (search) {
            queryParams.search = search;
          } else if (tag) {
            queryParams.tag = tag;
            queryParams.browse = browse;
          } else {
            queryParams.browse = browse;
          }

          fetchedThemes = await queryThemes(queryParams);
        }

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          themes: fetchedThemes.map(t => ({
            slug: t.slug,
            name: t.name,
            screenshot_url: t.screenshot_url,
            preview_url: t.preview_url,
            short_description: t.short_description,
            rating: t.rating,
            active_installs: t.active_installs,
            tags: t.tags || {}
          })),
          page,
          hasMore: fetchedThemes.length === 50
        }));
      } catch (err: any) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message, themes: [] }));
      }
      return;
    }

    // Color analysis endpoint - extracts colors from screenshot and matches to shadcn theme
    if (req.method === 'POST' && req.url === '/analyze-theme') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', async () => {
        try {
          const { screenshotUrl, themeName } = JSON.parse(body);

          console.log(chalk.gray(`  Analyzing colors for: ${themeName}...`));

          const colors = await extractColorsFromScreenshot(screenshotUrl);

          if (colors) {
            const match = matchColorsToTheme(colors);
            console.log(chalk.green('  ✓') + ` Matched to ${chalk.cyan(match.theme.label)}: ${match.reason}`);

            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({
              success: true,
              matchedTheme: match.theme.name,
              reason: match.reason,
              confidence: match.confidence,
              extractedColors: colors.dominant.slice(0, 5),
              isDark: colors.isDark
            }));
          } else {
            // Fallback to keyword matching if color extraction fails
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({
              success: false,
              matchedTheme: 'blue',
              reason: 'Color extraction failed, using default',
              confidence: 0.3
            }));
          }
        } catch (err: any) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: false, error: err.message }));
        }
      });
      return;
    }

    if (req.method === 'POST' && req.url === '/confirm') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', async () => {
        try {
          const { wpSlug, shadcnName } = JSON.parse(body);

          // For infinite scroll, theme might not be in initial themes array
          let wpTheme = themes.find(t => t.slug === wpSlug);

          // If not found, fetch it directly
          if (!wpTheme && !DEMO_MODE) {
            const fetched = await queryThemes({ search: wpSlug, per_page: 1 });
            wpTheme = fetched.find(t => t.slug === wpSlug);
          }

          const shadcnTheme = SHADCN_THEMES.find(t => t.name === shadcnName);

          if (!wpTheme || !shadcnTheme) {
            res.writeHead(404, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Theme not found' }));
            return;
          }

          // Generate both specs - pass shadcn theme to WP spec for consistent colors
          const wpSpec = generateSpecMarkdown(wpTheme, shadcnTheme);
          const shadcnSpec = generateShadcnSpec(shadcnTheme);

          const wpFilename = `${wpSlug}-landing-spec.md`;
          const shadcnFilename = `shadcn-${shadcnName}-theme.md`;

          await fs.writeFile(path.join(outputDir, wpFilename), wpSpec, 'utf-8');
          await fs.writeFile(path.join(outputDir, shadcnFilename), shadcnSpec, 'utf-8');

          console.log('\n' + chalk.green('✓') + ` WP spec: ${chalk.cyan(wpFilename)}`);
          console.log(chalk.green('✓') + ` shadcn spec: ${chalk.cyan(shadcnFilename)}`);

          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: true, files: [wpFilename, shadcnFilename] }));

          setTimeout(() => {
            console.log(chalk.gray('\nServer closed. Both specs are ready.\n'));
            console.log(chalk.bold('Output:'), chalk.cyan(outputDir));
            server.close();
            process.exit(0);
          }, 500);
        } catch (err: any) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: err.message }));
        }
      });
      return;
    }

    res.writeHead(404);
    res.end('Not found');
  });

  server.listen(port, () => {
    htmlSpinner.succeed(`Picker running at ${chalk.cyan(`http://localhost:${port}`)}`);
    console.log('\n' + chalk.green('✓') + ' Opening in browser...\n');

    const openCmd = process.platform === 'darwin' ? 'open'
      : process.platform === 'win32' ? 'start' : 'xdg-open';
    exec(`${openCmd} http://localhost:${port}`);

    console.log(chalk.bold('Flow:'));
    console.log(chalk.gray('  1. Pick a WordPress landing page theme'));
    console.log(chalk.gray('  2. Review the auto-matched shadcn/ui theme'));
    console.log(chalk.gray('  3. Adjust if needed, then confirm'));
    console.log(chalk.gray(`  4. Both specs written to: ${chalk.cyan(outputDir)}\n`));
    console.log(chalk.gray('Press Ctrl+C to cancel.\n'));
  });
}

// ─── shadcn/ui Theme Picker ──────────────────────────────────────────────────

export async function runUIThemePicker(): Promise<void> {
  console.log('\n' + chalk.bgMagenta.white.bold('                                          '));
  console.log(chalk.bgMagenta.white.bold('   shadcn/ui Theme Picker | Velocity       '));
  console.log(chalk.bgMagenta.white.bold('                                          ') + '\n');

  const outputDir = getOutputDir();
  const themes = SHADCN_THEMES;

  console.log(chalk.green('✓') + ` Loaded ${chalk.bold(themes.length)} shadcn/ui themes\n`);

  if (outputDir) {
    await runUIServerMode(themes, outputDir);
  } else {
    await runUIDownloadMode(themes);
  }
}

async function runUIServerMode(themes: ShadcnTheme[], outputDir: string): Promise<void> {
  await fs.ensureDir(outputDir);

  const htmlSpinner = ora('Starting UI theme picker server...').start();
  const port = await findAvailablePort(3457);
  const html = generateUIPickerHTML(themes, port);

  const server = http.createServer(async (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
      res.writeHead(200);
      res.end();
      return;
    }

    if (req.method === 'GET' && req.url === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(html);
      return;
    }

    if (req.method === 'POST' && req.url === '/select-ui') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', async () => {
        try {
          const { name } = JSON.parse(body);
          const theme = themes.find(t => t.name === name);

          if (!theme) {
            res.writeHead(404, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Theme not found' }));
            return;
          }

          const spec = generateShadcnSpec(theme);
          const filename = `shadcn-${name}-theme.md`;
          const filepath = path.join(outputDir, filename);

          await fs.writeFile(filepath, spec, 'utf-8');

          console.log('\n' + chalk.green('✓') + ` Theme spec written: ${chalk.cyan(filepath)}`);

          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: true, filename, filepath }));

          setTimeout(() => {
            console.log(chalk.gray('\nServer closed. Theme spec is ready.\n'));
            server.close();
            process.exit(0);
          }, 500);
        } catch (err: any) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: err.message }));
        }
      });
      return;
    }

    res.writeHead(404);
    res.end('Not found');
  });

  server.listen(port, () => {
    htmlSpinner.succeed(`UI theme picker running at ${chalk.cyan(`http://localhost:${port}`)}`);
    console.log('\n' + chalk.green('✓') + ' Opening in browser...\n');

    const openCmd = process.platform === 'darwin' ? 'open'
      : process.platform === 'win32' ? 'start' : 'xdg-open';
    exec(`${openCmd} http://localhost:${port}`);

    console.log(chalk.bold('Instructions:'));
    console.log(chalk.gray('  1. Browse the shadcn/ui themes in your browser'));
    console.log(chalk.gray('  2. Click a theme card to select it'));
    console.log(chalk.gray(`  3. Theme spec will be written to: ${chalk.cyan(outputDir)}`));
    console.log(chalk.gray('  4. Server will close automatically after selection\n'));
    console.log(chalk.gray('Press Ctrl+C to cancel.\n'));
  });
}

async function runUIDownloadMode(themes: ShadcnTheme[]): Promise<void> {
  const htmlSpinner = ora('Generating UI theme preview page...').start();

  const html = generateUIPickerHTML(themes);
  const tempDir = path.join(os.tmpdir(), 'shadcn-theme-picker');
  await fs.ensureDir(tempDir);
  const htmlPath = path.join(tempDir, 'picker.html');
  await fs.writeFile(htmlPath, html, 'utf-8');

  htmlSpinner.succeed('UI theme preview page generated');
  console.log('\n' + chalk.green('✓') + ' Opening in browser...\n');

  const openCmd = process.platform === 'darwin' ? 'open'
    : process.platform === 'win32' ? 'start' : 'xdg-open';

  exec(`${openCmd} "${htmlPath}"`, (err) => {
    if (err) {
      console.log(chalk.yellow('  Could not open browser automatically.'));
      console.log(chalk.gray(`  Open this file manually: ${htmlPath}\n`));
    }
  });

  console.log(chalk.bold('Instructions:'));
  console.log(chalk.gray('  1. Browse the shadcn/ui themes in your browser'));
  console.log(chalk.gray('  2. Click a theme card to download its config'));
  console.log(chalk.gray('  3. Use the CSS variables and Tailwind config in your project\n'));
  console.log(chalk.gray(`Preview file: ${htmlPath}`));
  console.log(chalk.gray('Press Ctrl+C to exit.\n'));
}

// ─── Utilities ───────────────────────────────────────────────────────────────

function findAvailablePort(startPort: number): Promise<number> {
  return new Promise((resolve) => {
    const server = http.createServer();
    server.listen(startPort, () => {
      server.close(() => resolve(startPort));
    });
    server.on('error', () => {
      resolve(findAvailablePort(startPort + 1));
    });
  });
}
