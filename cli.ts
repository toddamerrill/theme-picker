#!/usr/bin/env tsx
import inquirer from 'inquirer';
import chalk from 'chalk';
import ora from 'ora';
import * as path from 'path';
import * as fs from 'fs-extra';
import { queryThemes, WPTheme } from './api/themes';
import { scrapeTheme } from './api/scraper';
import { analyzeHTML } from './converter/html-parser';
import { analyzeStylesheet } from './converter/css-mapper';
import { buildConversionPrompt } from './prompts/conversion';
import { convertWithClaude } from './converter/claude-converter';
import { MOCK_THEMES, MOCK_HTML, MOCK_CSS } from './api/mock-data';
import { ScrapedTheme } from './api/scraper';

const DEMO_MODE = process.argv.includes('--demo') || process.argv.includes('-d');
const BROWSE_MODE = process.argv.includes('--browse') || process.argv.includes('--picker');

const OUTPUT_BASE = path.join(process.cwd(), 'output');
const EXPORTS_BASE = path.join(process.cwd(), 'exports');

// ─── Banner ───────────────────────────────────────────────────────────────────

function printBanner() {
  console.log('\n' + chalk.bgBlue.white.bold('                                          '));
  console.log(chalk.bgBlue.white.bold('   🎨  WP Theme → Native App Converter     '));
  console.log(chalk.bgBlue.white.bold('   Silverback CTO · Velocity Process       '));
  console.log(chalk.bgBlue.white.bold('                                          ') + '\n');
}

// ─── Theme Display ────────────────────────────────────────────────────────────

function displayThemes(themes: WPTheme[]) {
  console.log('\n' + chalk.bold('Available Themes:\n'));
  themes.forEach((theme, i) => {
    const stars = '★'.repeat(Math.round(theme.rating / 20)) + '☆'.repeat(5 - Math.round(theme.rating / 20));
    const installs = theme.active_installs >= 1000000
      ? chalk.green(`${(theme.active_installs / 1000000).toFixed(1)}M installs`)
      : chalk.yellow(`${(theme.active_installs / 1000).toFixed(0)}K installs`);

    console.log(
      chalk.cyan(`  ${String(i + 1).padStart(2)}.`) +
      chalk.white.bold(` ${theme.name.padEnd(22)}`) +
      chalk.yellow(stars) + '  ' +
      installs + '\n' +
      chalk.gray(`      ${theme.short_description?.substring(0, 80) || ''}`)
    );
    console.log();
  });
}

// ─── Main Flow ────────────────────────────────────────────────────────────────

async function main() {
  // Handle --browse mode (visual theme picker)
  if (BROWSE_MODE) {
    const { runVisualPicker } = await import('./picker');
    await runVisualPicker();
    return;
  }

  printBanner();

  // Check for ANTHROPIC_API_KEY
  if (!process.env.ANTHROPIC_API_KEY) {
    console.log(chalk.red('✗ ANTHROPIC_API_KEY not set. Export it before running:'));
    console.log(chalk.gray('  export ANTHROPIC_API_KEY=sk-ant-...'));
    process.exit(1);
  }

  let themes: WPTheme[] = [];
  let continueSearching = true;

  // ── Browse / Search Loop ──
  while (continueSearching) {
    const { searchMode } = await inquirer.prompt([{
      type: 'select',
      name: 'searchMode',
      message: 'How would you like to browse themes?',
      choices: [
        { name: '🔥 Popular themes', value: 'popular' },
        { name: '✨ New themes', value: 'new' },
        { name: '⭐ Featured themes', value: 'featured' },
        { name: '🔍 Search by keyword', value: 'search' },
        { name: '🏷️  Search by tag (business, portfolio, blog...)', value: 'tag' },
      ]
    }] as any);

    const spinner = ora('Fetching themes from WordPress.org...').start();

    try {
      if (DEMO_MODE) {
        themes = MOCK_THEMES;
        spinner.succeed(`Found ${chalk.bold(themes.length)} themes ${chalk.yellow('(demo mode)')}`);
      } else if (searchMode === 'search') {
        spinner.stop();
        const { keyword } = await inquirer.prompt([{
          type: 'input',
          name: 'keyword',
          message: 'Search themes:',
        }]);
        spinner.start();
        themes = await queryThemes({ search: keyword, per_page: 12 });
        spinner.succeed(`Found ${chalk.bold(themes.length)} themes`);
      } else if (searchMode === 'tag') {
        spinner.stop();
        const { tag } = await inquirer.prompt([{
          type: 'input',
          name: 'tag',
          message: 'Tag (e.g. business, portfolio, blog, minimal):',
        }]);
        spinner.start();
        themes = await queryThemes({ tag, browse: 'popular', per_page: 12 });
        spinner.succeed(`Found ${chalk.bold(themes.length)} themes`);
      } else {
        themes = await queryThemes({ browse: searchMode as any, per_page: 12 });
        spinner.succeed(`Found ${chalk.bold(themes.length)} themes`);
      }
    } catch (err: any) {
      spinner.fail('Failed to fetch themes: ' + err.message);
      if (!DEMO_MODE) {
        console.log(chalk.yellow('  Tip: Run with --demo flag to test without network access'));
        console.log(chalk.gray('  npm start -- --demo'));
      }
      process.exit(1);
    }

    displayThemes(themes);

    const { action } = await inquirer.prompt([{
      type: 'select',
      name: 'action',
      message: 'What would you like to do?',
      choices: [
        { name: '✅ Select a theme to convert', value: 'select' },
        { name: '🔄 Search again', value: 'again' },
        { name: '🚪 Exit', value: 'exit' },
      ]
    }] as any);

    if (action === 'exit') process.exit(0);
    if (action === 'select') continueSearching = false;
  }

  // ── Theme Selection ──
  const themeChoices = themes.map((t, i) => ({
    name: `${t.name} — ${t.short_description?.substring(0, 60) || ''}`,
    value: i,
  }));

  const { themeIndex } = await inquirer.prompt([{
    type: 'select',
    name: 'themeIndex',
    message: 'Select a theme:',
    choices: themeChoices,
    pageSize: 15,
  }] as any);

  const selectedTheme = themes[themeIndex];
  console.log('\n' + chalk.green('✓') + ` Selected: ${chalk.bold(selectedTheme.name)}`);
  console.log(chalk.gray(`  Preview: https://wp-themes.com/${selectedTheme.slug}/`));

  // ── Framework Selection ──
  const { framework } = await inquirer.prompt([{
    type: 'select',
    name: 'framework',
    message: 'Convert to which framework?',
    choices: [
      { name: '▲  Next.js 14 (App Router + TypeScript + Tailwind)', value: 'nextjs' },
      { name: '⚛️  React 18 (Vite + TypeScript + Tailwind)', value: 'react' },
      { name: '🚀 Astro 4 (TypeScript + Tailwind + React islands)', value: 'astro' },
      { name: '📄 Vanilla HTML/TS (no framework)', value: 'html' },
    ]
  }] as any);

  // ── Output Directory ──
  const defaultOutput = path.join(OUTPUT_BASE, `${selectedTheme.slug}-${framework}`);
  const { outputDir } = await inquirer.prompt([{
    type: 'input',
    name: 'outputDir',
    message: 'Output directory:',
    default: defaultOutput,
  }]);

  console.log('');

  // ── Step 1: Scrape ──
  const scrapeSpinner = ora(
    DEMO_MODE
      ? `Loading demo theme data for ${selectedTheme.slug}...`
      : `Scraping theme preview from wp-themes.com/${selectedTheme.slug}/...`
  ).start();
  let scrapedTheme: ScrapedTheme;

  try {
    if (DEMO_MODE) {
      // Use mock data in demo mode
      scrapedTheme = {
        slug: selectedTheme.slug,
        outputDir: path.join(EXPORTS_BASE, selectedTheme.slug),
        pages: [{ url: 'index.html', filename: 'index.html', title: selectedTheme.name, html: MOCK_HTML }],
        assets: ['assets/logo.svg', 'assets/hero-image.png'],
        stylesheets: [],
      };
      scrapeSpinner.succeed(`Loaded: ${chalk.bold('1')} pages (demo mode — using Astra-style mock data)`);
    } else {
      scrapedTheme = await scrapeTheme(selectedTheme.slug, EXPORTS_BASE);
      scrapeSpinner.succeed(
        `Scraped: ${chalk.bold(scrapedTheme.pages.length)} pages, ` +
        `${chalk.bold(scrapedTheme.stylesheets.length)} stylesheets, ` +
        `${chalk.bold(scrapedTheme.assets.length)} assets`
      );
    }
  } catch (err: any) {
    scrapeSpinner.fail('Scraping failed: ' + err.message);
    console.log(chalk.yellow('  Tip: Install wget for better scraping: brew install wget'));
    process.exit(1);
  }

  // ── Step 2: Analyze ──
  const analyzeSpinner = ora('Analyzing HTML structure and CSS...').start();

  let htmlContent = '';
  let cssContent = '';

  if (scrapedTheme.pages.length > 0) {
    htmlContent = scrapedTheme.pages[0].html;
  }

  if (DEMO_MODE) {
    cssContent = MOCK_CSS;
  } else if (scrapedTheme.stylesheets.length > 0) {
    try {
      cssContent = await fs.readFile(scrapedTheme.stylesheets[0], 'utf-8');
    } catch {}
  }

  const analysis = analyzeHTML(htmlContent || '<html><body><h1>Theme</h1></body></html>', 'index.html');
  const cssAnalysis = cssContent ? analyzeStylesheet(cssContent) : null;

  analyzeSpinner.succeed(
    `Analyzed: ${chalk.bold(analysis.layoutType)} layout · ` +
    `Components: ${chalk.bold([...analysis.components.layout, ...analysis.components.sharedElements].join(', ') || 'none detected')} · ` +
    `${cssAnalysis ? chalk.bold(Object.keys(cssAnalysis.mapped).length) + ' CSS rules mappable to Tailwind' : ''}`
  );

  // ── Step 3: Convert with Claude ──
  console.log('\n' + chalk.bold('🤖 Sending to Claude for conversion...\n'));
  console.log(chalk.gray('─'.repeat(60)));

  const prompt = buildConversionPrompt(
    scrapedTheme,
    analysis,
    htmlContent,
    cssContent,
    framework as any
  );

  let outputChunks = 0;
  const convertResult = await convertWithClaude(
    prompt,
    outputDir,
    (chunk) => {
      process.stdout.write(chalk.gray(chunk));
      outputChunks++;
    }
  );

  console.log('\n' + chalk.gray('─'.repeat(60)) + '\n');

  // ── Results ──
  console.log(chalk.green.bold('✅ Conversion Complete!\n'));
  console.log(chalk.bold('Files created:'));
  convertResult.filesCreated.forEach(f => {
    console.log(chalk.green('  + ') + f);
  });

  console.log('\n' + chalk.bold('Stats:'));
  console.log(`  Tokens used: ${chalk.cyan(convertResult.tokensUsed.toLocaleString())}`);
  console.log(`  Estimated cost: ${chalk.cyan('~$' + ((convertResult.tokensUsed / 1000) * 0.015).toFixed(2))}`);
  console.log(`  Output: ${chalk.cyan(outputDir)}`);

  // ── Next Steps ──
  console.log('\n' + chalk.bold('Next Steps:'));
  if (framework === 'nextjs') {
    console.log(chalk.gray(`  cd ${outputDir}`));
    console.log(chalk.gray('  npm install'));
    console.log(chalk.gray('  npm run dev'));
  } else if (framework === 'react') {
    console.log(chalk.gray(`  cd ${outputDir}`));
    console.log(chalk.gray('  npm install'));
    console.log(chalk.gray('  npm run dev'));
  } else if (framework === 'astro') {
    console.log(chalk.gray(`  cd ${outputDir}`));
    console.log(chalk.gray('  npm install'));
    console.log(chalk.gray('  npm run dev'));
  }

  console.log('\n' + chalk.gray(`Raw Claude response saved to: ${outputDir}/_claude_response.md`));
  console.log(chalk.gray(`Full theme export at: ${scrapedTheme.outputDir}\n`));
}

main().catch(err => {
  console.error(chalk.red('\n✗ Fatal error:'), err.message);
  process.exit(1);
});
