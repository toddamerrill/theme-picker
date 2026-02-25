#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { writeFile, mkdir } from 'fs/promises';
import * as path from 'path';
import * as http from 'http';
import { exec } from 'child_process';
import { queryThemes, WPTheme } from './api/themes.js';
import { generateSpecMarkdown } from './picker/spec-generator.js';
import { SHADCN_THEMES, generateShadcnSpec } from './picker/shadcn-themes.js';
import { generateUnifiedPickerHTML } from './picker/unified-picker.js';
import { extractColorsFromScreenshot, matchColorsToTheme } from './picker/color-extractor.js';

const server = new Server(
  {
    name: 'wp-theme-picker',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'pick_theme',
        description: 'Opens a visual theme picker in the browser. Select a WordPress landing page theme and get an auto-matched shadcn/ui React theme. Returns spec files for both themes that can be used to build the project.',
        inputSchema: {
          type: 'object',
          properties: {
            output_directory: {
              type: 'string',
              description: 'The directory where spec files will be written (absolute path)',
            },
          },
          required: ['output_directory'],
        },
      },
      {
        name: 'list_shadcn_themes',
        description: 'Lists all available shadcn/ui themes with their color information',
        inputSchema: {
          type: 'object',
          properties: {},
        },
      },
    ],
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name === 'list_shadcn_themes') {
    const themes = SHADCN_THEMES.map(t => ({
      name: t.name,
      label: t.label,
      style: t.style,
      primaryColor: t.colors.primary,
    }));
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(themes, null, 2),
        },
      ],
    };
  }

  if (name === 'pick_theme') {
    const outputDir = args?.output_directory as string;

    if (!outputDir) {
      return {
        content: [{ type: 'text', text: 'Error: output_directory is required' }],
        isError: true,
      };
    }

    try {
      // Ensure output directory exists
      await mkdir(outputDir, { recursive: true });

      // Fetch themes
      const themes = await queryThemes({ browse: 'popular', per_page: 100 });

      // Start server and wait for selection
      const result = await runPickerServer(themes, outputDir);

      return {
        content: [
          {
            type: 'text',
            text: result,
          },
        ],
      };
    } catch (err: any) {
      return {
        content: [{ type: 'text', text: `Error: ${err.message}` }],
        isError: true,
      };
    }
  }

  return {
    content: [{ type: 'text', text: `Unknown tool: ${name}` }],
    isError: true,
  };
});

async function runPickerServer(themes: WPTheme[], outputDir: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const port = 3456 + Math.floor(Math.random() * 100);
    const html = generateUnifiedPickerHTML(themes, port);

    const httpServer = http.createServer(async (req, res) => {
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

      // Themes endpoint for infinite scroll
      if (req.method === 'GET' && req.url?.startsWith('/themes')) {
        const url = new URL(req.url, `http://localhost:${port}`);
        const page = parseInt(url.searchParams.get('page') || '1');
        const browse = url.searchParams.get('browse') || 'popular';
        const tag = url.searchParams.get('tag') || '';
        const search = url.searchParams.get('search') || '';

        try {
          const queryParams: any = { per_page: 50, page };
          if (search) {
            queryParams.search = search;
          } else if (tag) {
            queryParams.tag = tag;
            queryParams.browse = browse;
          } else {
            queryParams.browse = browse;
          }

          const fetchedThemes = await queryThemes(queryParams);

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

      // Color analysis endpoint
      if (req.method === 'POST' && req.url === '/analyze-theme') {
        let body = '';
        req.on('data', chunk => { body += chunk; });
        req.on('end', async () => {
          try {
            const { screenshotUrl } = JSON.parse(body);
            const colors = await extractColorsFromScreenshot(screenshotUrl);

            if (colors) {
              const match = matchColorsToTheme(colors);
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
              res.writeHead(200, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({
                success: false,
                matchedTheme: 'blue',
                reason: 'Color extraction failed',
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

      // Confirm selection
      if (req.method === 'POST' && req.url === '/confirm') {
        let body = '';
        req.on('data', chunk => { body += chunk; });
        req.on('end', async () => {
          try {
            const { wpSlug, shadcnName } = JSON.parse(body);

            let wpTheme = themes.find(t => t.slug === wpSlug);
            if (!wpTheme) {
              const fetched = await queryThemes({ search: wpSlug, per_page: 1 });
              wpTheme = fetched.find(t => t.slug === wpSlug);
            }

            const shadcnTheme = SHADCN_THEMES.find(t => t.name === shadcnName);

            if (!wpTheme || !shadcnTheme) {
              res.writeHead(404, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ error: 'Theme not found' }));
              return;
            }

            const wpSpec = generateSpecMarkdown(wpTheme, shadcnTheme);
            const shadcnSpec = generateShadcnSpec(shadcnTheme);

            const wpFilename = `${wpSlug}-landing-spec.md`;
            const shadcnFilename = `shadcn-${shadcnName}-theme.md`;

            await writeFile(path.join(outputDir, wpFilename), wpSpec, 'utf-8');
            await writeFile(path.join(outputDir, shadcnFilename), shadcnSpec, 'utf-8');

            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: true, files: [wpFilename, shadcnFilename] }));

            // Close server and resolve
            setTimeout(() => {
              httpServer.close();
              resolve(`Theme selection complete!\n\nFiles written to ${outputDir}:\n- ${wpFilename}\n- ${shadcnFilename}\n\nWordPress Theme: ${wpTheme!.name}\nshadcn/ui Theme: ${shadcnTheme.label}\n\nYou can now use these specs to build your project.`);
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

    httpServer.listen(port, () => {
      // Open browser
      const openCmd = process.platform === 'darwin' ? 'open'
        : process.platform === 'win32' ? 'start' : 'xdg-open';
      exec(`${openCmd} http://localhost:${port}`);
    });

    // Timeout after 5 minutes
    setTimeout(() => {
      httpServer.close();
      reject(new Error('Theme picker timed out after 5 minutes'));
    }, 5 * 60 * 1000);
  });
}

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch(console.error);
