import * as cheerio from 'cheerio';
import * as path from 'path';

export interface ComponentMap {
  layout: string[];       // header, footer, nav, sidebar
  pages: PageComponent[];
  sharedElements: string[];
}

export interface PageComponent {
  name: string;
  route: string;
  htmlFile: string;
  sections: string[];
}

export interface AnalysisResult {
  components: ComponentMap;
  cssVariables: string[];
  colorPalette: string[];
  fontFamilies: string[];
  hasHero: boolean;
  hasNav: boolean;
  hasFooter: boolean;
  hasSidebar: boolean;
  layoutType: 'full-width' | 'boxed' | 'sidebar-left' | 'sidebar-right';
  suggestedRoutes: RouteMap[];
}

export interface RouteMap {
  filename: string;
  suggestedRoute: string;
  pageTitle: string;
}

export function analyzeHTML(html: string, filename: string): AnalysisResult {
  const $ = cheerio.load(html);

  const hasNav = !!($('nav, header, #header, .header, .site-header, #masthead').length);
  const hasFooter = !!($('footer, #footer, .footer, .site-footer, #colophon').length);
  const hasSidebar = !!($('aside, .sidebar, #sidebar, [class*="sidebar"]').length);
  const hasHero = !!($('[class*="hero"], [class*="banner"], [class*="jumbotron"], [id*="hero"]').length);

  let layoutType: AnalysisResult['layoutType'] = 'full-width';
  if (hasSidebar) {
    const sidebarEl = $('aside, .sidebar, #sidebar').first();
    // Rough check: if sidebar comes before main content in DOM, it's left
    const sidebarIndex = $('*').index(sidebarEl);
    const mainIndex = $('main, .main, #main, #content').length
      ? $('*').index($('main, .main, #main, #content').first())
      : 999;
    layoutType = sidebarIndex < mainIndex ? 'sidebar-left' : 'sidebar-right';
  }

  // Extract colors from inline styles
  const colorMatches = new Set<string>();
  $('[style]').each((_, el) => {
    const style = $(el).attr('style') || '';
    const colors = style.match(/#[0-9a-fA-F]{3,6}|rgb\([^)]+\)|rgba\([^)]+\)/g) || [];
    colors.forEach(c => colorMatches.add(c));
  });

  // Extract font families from style tags
  const fontFamilies: string[] = [];
  const styleContent = $('style').text();
  const fontMatches = styleContent.match(/font-family:\s*([^;{}]+)/g) || [];
  fontMatches.forEach(f => {
    const family = f.replace('font-family:', '').trim();
    if (!fontFamilies.includes(family)) fontFamilies.push(family);
  });

  // Detect sections
  const sections: string[] = [];
  $('section, .section, [class*="section-"], [id*="section"]').each((_, el) => {
    const id = $(el).attr('id') || $(el).attr('class')?.split(' ')[0] || 'section';
    sections.push(id);
  });

  // Build component map
  const components: ComponentMap = {
    layout: [
      ...(hasNav ? ['Header'] : []),
      ...(hasFooter ? ['Footer'] : []),
      ...(hasSidebar ? ['Sidebar'] : []),
    ],
    pages: [{
      name: filenameToComponentName(filename),
      route: filenameToRoute(filename),
      htmlFile: filename,
      sections,
    }],
    sharedElements: detectSharedElements($),
  };

  const suggestedRoutes: RouteMap[] = [{
    filename,
    suggestedRoute: filenameToRoute(filename),
    pageTitle: $('title').text() || filename,
  }];

  return {
    components,
    cssVariables: [],
    colorPalette: Array.from(colorMatches).slice(0, 20),
    fontFamilies: fontFamilies.slice(0, 5),
    hasHero,
    hasNav,
    hasFooter,
    hasSidebar,
    layoutType,
    suggestedRoutes,
  };
}

function detectSharedElements($: any): string[] {
  const shared: string[] = [];
  if ($('[class*="card"]').length > 2) shared.push('Card');
  if ($('[class*="btn"], button').length > 2) shared.push('Button');
  if ($('[class*="modal"], [role="dialog"]').length) shared.push('Modal');
  if ($('form').length) shared.push('Form');
  if ($('[class*="carousel"], [class*="slider"]').length) shared.push('Carousel');
  if ($('[class*="accordion"]').length) shared.push('Accordion');
  if ($('table').length) shared.push('Table');
  if ($('[class*="testimonial"]').length) shared.push('Testimonial');
  if ($('[class*="pricing"]').length) shared.push('PricingCard');
  if ($('[class*="gallery"]').length) shared.push('Gallery');
  return shared;
}

function filenameToRoute(filename: string): string {
  const name = path.basename(filename, path.extname(filename));
  if (name === 'index') return '/';
  return '/' + name.toLowerCase().replace(/[^a-z0-9]/g, '-');
}

function filenameToComponentName(filename: string): string {
  const name = path.basename(filename, path.extname(filename));
  return name.charAt(0).toUpperCase() + name.slice(1).replace(/[-_](\w)/g, (_, c) => c.toUpperCase()) + 'Page';
}
