import { AnalysisResult } from '../converter/html-parser';
import { ScrapedTheme } from '../api/scraper';

export interface ConversionPrompt {
  systemPrompt: string;
  userPrompt: string;
}

export function buildConversionPrompt(
  theme: ScrapedTheme,
  analysis: AnalysisResult,
  htmlContent: string,
  cssContent: string,
  targetFramework: 'nextjs' | 'react' | 'astro' | 'html'
): ConversionPrompt {

  const frameworkInstructions = {
    nextjs: `
- Use Next.js 14 App Router (/app directory)
- Use next/image for all images with proper width/height
- Use next/link for all internal navigation
- Create layout.tsx for the root layout (html, body)
- Create page.tsx files for each route
- Use 'use client' directive only when component needs interactivity`,
    react: `
- Use React 18 with TypeScript
- Use React Router v6 for navigation
- Use lazy() and Suspense for route code splitting
- Use Context API for any shared state`,
    astro: `
- Use Astro 4 with TypeScript
- Use .astro components for static content
- Use React islands (client:load) only for interactive elements
- Leverage Astro's built-in asset optimization`,
    html: `
- Output vanilla HTML5, CSS3, and TypeScript
- No framework dependencies
- Use Web Components for reusable elements
- Use ES modules for JavaScript`
  };

  const systemPrompt = `You are an expert frontend developer specializing in converting WordPress themes to modern, production-ready web applications. You produce clean, typed TypeScript code with zero WordPress dependencies in the runtime. Your output is always complete, runnable code — never pseudocode or placeholders.`;

  const userPrompt = `Convert this WordPress theme export to a production ${targetFramework.toUpperCase()} application with zero WordPress in the runtime stack.

## Theme Info
- Slug: ${theme.slug}
- Pages detected: ${theme.pages.length}
- Stylesheets: ${theme.stylesheets.length}
- Layout: ${analysis.layoutType}
- Has Hero: ${analysis.hasHero}
- Has Nav: ${analysis.hasNav}
- Has Footer: ${analysis.hasFooter}
- Has Sidebar: ${analysis.hasSidebar}
- Detected Components: ${[...analysis.components.layout, ...analysis.components.sharedElements].join(', ')}
- Color palette detected: ${analysis.colorPalette.slice(0, 8).join(', ')}
- Fonts detected: ${analysis.fontFamilies.slice(0, 3).join(', ')}

## Framework Rules
${frameworkInstructions[targetFramework]}

## Conversion Rules
1. Extract header/nav to /components/Header.tsx
2. Extract footer to /components/Footer.tsx  
3. Extract sidebar (if present) to /components/Sidebar.tsx
4. Create a component for each detected shared element: ${analysis.components.sharedElements.join(', ')}
5. CSS Strategy:
   - Use Tailwind CSS utilities for layout, spacing, typography where equivalent exists
   - Preserve custom/brand CSS in globals.css as CSS custom properties
   - Keep component-specific CSS in [Component].module.css files
   - Add // TODO: migrate to Tailwind comment on any complex custom CSS kept in modules
6. Create /data/content.ts with ALL hardcoded text as typed TypeScript constants
7. Create /data/types.ts with TypeScript interfaces for all data structures
8. Images: reference from /public directory, use descriptive alt text
9. Replace ALL PHP template tags with props, never leave WP/PHP syntax in output
10. Add proper aria-labels and semantic HTML5 elements throughout
11. Create a README.md documenting component tree and how to swap content

## HTML Source (Primary Page)
\`\`\`html
${htmlContent.substring(0, 12000)}
${htmlContent.length > 12000 ? '\n... [truncated — extract patterns from above and apply consistently] ...' : ''}
\`\`\`

## CSS Source (Primary Stylesheet)
\`\`\`css
${cssContent.substring(0, 6000)}
${cssContent.length > 6000 ? '\n... [truncated — identify variables, color scheme, font setup from above] ...' : ''}
\`\`\`

## Required Output Structure
Output the complete file tree first, then each file's full contents wrapped in \`\`\`filepath/filename.tsx blocks. Every file must be complete and immediately runnable. Do not skip or abbreviate any file.

Start with: package.json → tsconfig.json → tailwind.config.ts → /data/content.ts → /data/types.ts → layout files → components → pages → README.md`;

  return { systemPrompt, userPrompt };
}

export function buildFileStructurePrompt(themeName: string, targetFramework: string): string {
  return `Generate the ideal file structure for a ${targetFramework} app converted from the WordPress theme "${themeName}". Return as a tree diagram with brief descriptions.`;
}
