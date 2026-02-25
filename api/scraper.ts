import { execSync } from 'child_process';
import * as fs from 'fs-extra';
import * as path from 'path';
import axios from 'axios';
import * as cheerio from 'cheerio';

export interface ScrapedTheme {
  slug: string;
  outputDir: string;
  pages: ScrapedPage[];
  assets: string[];
  stylesheets: string[];
}

export interface ScrapedPage {
  url: string;
  filename: string;
  title: string;
  html: string;
}

const PREVIEW_BASE = 'https://wp-themes.com';

export async function scrapeTheme(slug: string, outputBase: string): Promise<ScrapedTheme> {
  const outputDir = path.join(outputBase, slug);
  await fs.ensureDir(outputDir);

  const previewUrl = `${PREVIEW_BASE}/${slug}/`;

  // Try wget first (fastest, most complete)
  const wgetAvailable = isCommandAvailable('wget');

  if (wgetAvailable) {
    await scrapeWithWget(previewUrl, outputDir, slug);
  } else {
    await scrapeWithNode(previewUrl, outputDir, slug);
  }

  return analyzeExport(slug, outputDir);
}

async function scrapeWithWget(url: string, outputDir: string, slug: string): Promise<void> {
  const cmd = [
    'wget',
    '--mirror',
    '--convert-links',
    '--adjust-extension',
    '--page-requisites',
    '--no-parent',
    '--timeout=30',
    '--tries=3',
    '--quiet',
    `-P ${outputDir}`,
    url
  ].join(' ');

  execSync(cmd, { stdio: 'pipe', timeout: 120000 });
}

async function scrapeWithNode(url: string, outputDir: string, slug: string): Promise<void> {
  // Fallback: manual fetch of HTML + linked assets
  const visited = new Set<string>();
  const queue = [url];
  const base = new URL(url);

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (visited.has(current)) continue;
    visited.add(current);

    try {
      const res = await axios.get(current, {
        timeout: 15000,
        responseType: current.match(/\.(css|js|png|jpg|gif|woff|woff2|svg)$/) ? 'arraybuffer' : 'text',
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; WP-Theme-Importer/1.0)' }
      });

      // Determine local save path
      const urlPath = new URL(current).pathname;
      let savePath = path.join(outputDir, 'wp-themes.com', slug, urlPath);
      if (savePath.endsWith('/')) savePath += 'index.html';
      if (!path.extname(savePath)) savePath += '.html';

      await fs.ensureDir(path.dirname(savePath));

      if (typeof res.data === 'string') {
        await fs.writeFile(savePath, res.data, 'utf-8');

        // Parse HTML for more links
        if (current.endsWith('/') || current.endsWith('.html') || !path.extname(current)) {
          const $ = cheerio.load(res.data);
          $('a[href], link[href], script[src], img[src]').each((_, el) => {
            const href = $(el).attr('href') || $(el).attr('src');
            if (!href) return;
            try {
              const abs = new URL(href, base).toString();
              if (abs.startsWith(base.origin) && !visited.has(abs)) {
                queue.push(abs);
              }
            } catch {}
          });
        }
      } else {
        await fs.writeFile(savePath, Buffer.from(res.data));
      }
    } catch (err) {
      // Skip failed assets silently
    }
  }
}

async function analyzeExport(slug: string, outputDir: string): Promise<ScrapedTheme> {
  const pages: ScrapedPage[] = [];
  const assets: string[] = [];
  const stylesheets: string[] = [];

  const walk = async (dir: string) => {
    if (!await fs.pathExists(dir)) return;
    const entries = await fs.readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        await walk(fullPath);
      } else if (entry.name.endsWith('.html') || entry.name.endsWith('.htm')) {
        const html = await fs.readFile(fullPath, 'utf-8');
        const $ = cheerio.load(html);
        const title = $('title').text() || entry.name;
        pages.push({ url: fullPath, filename: entry.name, title, html });
      } else if (entry.name.endsWith('.css')) {
        stylesheets.push(fullPath);
      } else if (entry.name.match(/\.(js|png|jpg|gif|svg|woff|woff2|ttf|ico)$/)) {
        assets.push(fullPath);
      }
    }
  };

  await walk(outputDir);

  return { slug, outputDir, pages, assets, stylesheets };
}

function isCommandAvailable(cmd: string): boolean {
  try {
    execSync(`which ${cmd}`, { stdio: 'pipe' });
    return true;
  } catch {
    return false;
  }
}
