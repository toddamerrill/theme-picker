import axios from 'axios';

export interface WPTheme {
  slug: string;
  name: string;
  version: string;
  author: string;
  rating: number;
  num_ratings: number;
  active_installs: number;
  downloaded: number;
  short_description: string;
  description: string;
  preview_url: string;
  screenshot_url: string;
  tags: Record<string, string>;
  homepage: string;
}

export interface ThemeQueryOptions {
  browse?: 'popular' | 'new' | 'featured' | 'updated';
  search?: string;
  tag?: string;
  per_page?: number;
  page?: number;
}

export async function queryThemes(opts: ThemeQueryOptions = {}): Promise<WPTheme[]> {
  const params = new URLSearchParams({
    action: 'query_themes',
    'request[browse]': opts.browse || 'popular',
    'request[per_page]': String(opts.per_page || 24),
    'request[page]': String(opts.page || 1),
    'request[fields][screenshot_url]': '1',
    'request[fields][preview_url]': '1',
    'request[fields][tags]': '1',
    'request[fields][short_description]': '1',
    'request[fields][rating]': '1',
    'request[fields][active_installs]': '1',
  });

  if (opts.search) params.set('request[search]', opts.search);
  if (opts.tag) params.set('request[tag]', opts.tag);

  const res = await axios.post(
    'https://api.wordpress.org/themes/info/1.1/',
    params.toString(),
    { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
  );

  return res.data.themes || [];
}

export async function getThemeDetails(slug: string): Promise<WPTheme> {
  const params = new URLSearchParams({
    action: 'theme_information',
    'request[slug]': slug,
    'request[fields][screenshot_url]': '1',
    'request[fields][preview_url]': '1',
    'request[fields][sections]': '1',
    'request[fields][tags]': '1',
  });

  const res = await axios.post(
    'https://api.wordpress.org/themes/info/1.1/',
    params.toString(),
    { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
  );

  return res.data;
}
