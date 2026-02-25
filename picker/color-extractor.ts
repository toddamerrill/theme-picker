import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const sharp = require('sharp');
import { ShadcnTheme, SHADCN_THEMES } from './shadcn-themes.js';

interface ExtractedColors {
  dominant: string[];
  isDark: boolean;
  primaryHue: number;
  hasSaturatedColor?: boolean;
}

interface ColorMatch {
  theme: ShadcnTheme;
  reason: string;
  confidence: number;
}

/**
 * Fetch and extract dominant colors from a screenshot URL
 */
export async function extractColorsFromScreenshot(screenshotUrl: string): Promise<ExtractedColors | null> {
  try {
    // Fix protocol-relative URLs
    let url = screenshotUrl;
    if (url.startsWith('//')) {
      url = 'https:' + url;
    }

    // Fetch the image
    const response = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; ThemeImporter/1.0)' }
    });

    if (!response.ok) {
      console.error(`Failed to fetch screenshot: ${response.status}`);
      return null;
    }

    const buffer = Buffer.from(await response.arrayBuffer());

    // Resize to small size for faster processing and get raw pixel data
    const { data, info } = await sharp(buffer)
      .resize(50, 50, { fit: 'cover' })
      .raw()
      .toBuffer({ resolveWithObject: true });

    // Extract colors from pixels
    const colors = extractDominantColors(data, info.width, info.height, info.channels);

    return colors;
  } catch (err) {
    console.error('Color extraction failed:', err);
    return null;
  }
}

/**
 * Extract dominant colors from raw pixel data using simple clustering
 */
function extractDominantColors(
  data: Buffer,
  width: number,
  height: number,
  channels: number
): ExtractedColors {
  const pixels: Array<{ r: number; g: number; b: number }> = [];

  // Sample pixels
  for (let i = 0; i < data.length; i += channels) {
    pixels.push({
      r: data[i],
      g: data[i + 1],
      b: data[i + 2]
    });
  }

  // Calculate average brightness to determine if dark theme
  const avgBrightness = pixels.reduce((sum, p) => sum + (p.r + p.g + p.b) / 3, 0) / pixels.length;
  const isDark = avgBrightness < 128;

  // Group similar colors using simple bucketing
  const colorBuckets: Map<string, { count: number; r: number; g: number; b: number; s: number; h: number }> = new Map();

  for (const pixel of pixels) {
    // Quantize to reduce color space (bucket by 32)
    const qr = Math.floor(pixel.r / 32) * 32;
    const qg = Math.floor(pixel.g / 32) * 32;
    const qb = Math.floor(pixel.b / 32) * 32;
    const key = `${qr},${qg},${qb}`;

    const { h, s } = rgbToHsl(pixel.r / 255, pixel.g / 255, pixel.b / 255);

    const existing = colorBuckets.get(key);
    if (existing) {
      existing.count++;
      existing.r += pixel.r;
      existing.g += pixel.g;
      existing.b += pixel.b;
    } else {
      colorBuckets.set(key, { count: 1, r: pixel.r, g: pixel.g, b: pixel.b, s, h });
    }
  }

  // Sort by frequency and get top colors
  const sortedBuckets = Array.from(colorBuckets.values())
    .sort((a, b) => b.count - a.count);

  // Average each bucket and convert to hex (top 10)
  const dominantColors = sortedBuckets.slice(0, 10).map(bucket => {
    const r = Math.round(bucket.r / bucket.count);
    const g = Math.round(bucket.g / bucket.count);
    const b = Math.round(bucket.b / bucket.count);
    return rgbToHex(r, g, b);
  });

  // Find saturated colors (filter out white, black, grays)
  const saturatedBuckets = sortedBuckets.filter(bucket => {
    const r = bucket.r / bucket.count;
    const g = bucket.g / bucket.count;
    const b = bucket.b / bucket.count;
    const { s, l } = rgbToHsl(r / 255, g / 255, b / 255);
    // Must have saturation > 25% and not be too dark or too light
    return s > 0.25 && l > 0.15 && l < 0.85;
  });

  let primaryHue = 0;
  let foundSaturatedColor = false;

  if (saturatedBuckets.length > 0) {
    // Sort saturated colors by (saturation * count) to find most prominent accent
    saturatedBuckets.sort((a, b) => {
      const aR = a.r / a.count / 255, aG = a.g / a.count / 255, aB = a.b / a.count / 255;
      const bR = b.r / b.count / 255, bG = b.g / b.count / 255, bB = b.b / b.count / 255;
      const aSat = rgbToHsl(aR, aG, aB).s;
      const bSat = rgbToHsl(bR, bG, bB).s;
      // Weight by saturation * sqrt(count)
      return (bSat * Math.sqrt(b.count)) - (aSat * Math.sqrt(a.count));
    });

    const best = saturatedBuckets[0];
    const r = best.r / best.count / 255;
    const g = best.g / best.count / 255;
    const b = best.b / best.count / 255;
    const { h, s } = rgbToHsl(r, g, b);

    if (s > 0.25) {
      primaryHue = h;
      foundSaturatedColor = true;
    }
  }

  return {
    dominant: dominantColors,
    isDark,
    primaryHue,
    hasSaturatedColor: foundSaturatedColor
  } as ExtractedColors;
}

/**
 * Match extracted colors to the best shadcn theme
 */
export function matchColorsToTheme(colors: ExtractedColors): ColorMatch {
  const { dominant, isDark, primaryHue, hasSaturatedColor } = colors;

  // Define hue ranges for each theme (0-360)
  const hueRanges: Array<{ theme: string; hueMin: number; hueMax: number; label: string }> = [
    { theme: 'red', hueMin: 350, hueMax: 360, label: 'Red tones' },
    { theme: 'red', hueMin: 0, hueMax: 15, label: 'Red tones' },
    { theme: 'orange', hueMin: 15, hueMax: 45, label: 'Orange/warm tones' },
    { theme: 'yellow', hueMin: 45, hueMax: 70, label: 'Yellow/gold tones' },
    { theme: 'green', hueMin: 70, hueMax: 170, label: 'Green tones' },
    { theme: 'blue', hueMin: 170, hueMax: 260, label: 'Blue tones' },
    { theme: 'violet', hueMin: 260, hueMax: 290, label: 'Purple/violet tones' },
    { theme: 'rose', hueMin: 290, hueMax: 350, label: 'Pink/rose tones' },
  ];

  let matchedTheme = 'blue';
  let matchReason = 'Default professional blue';
  let confidence = 0.5;

  // Only use hue-based matching if we found a saturated color
  if (hasSaturatedColor) {
    for (const range of hueRanges) {
      if ((primaryHue >= range.hueMin && primaryHue < range.hueMax) ||
          (range.hueMin > range.hueMax && (primaryHue >= range.hueMin || primaryHue < range.hueMax))) {
        matchedTheme = range.theme;
        matchReason = `Detected ${range.label} (hue: ${Math.round(primaryHue)}°)`;
        confidence = 0.85;
        break;
      }
    }
  } else {
    // No saturated accent color found - use neutral based on brightness
    matchedTheme = isDark ? 'zinc' : 'slate';
    matchReason = isDark ? 'Dark theme, no strong accent' : 'Light theme, no strong accent';
    confidence = 0.6;
  }

  // Note dark background in reason
  if (isDark && hasSaturatedColor) {
    matchReason += ' (dark background)';
  }

  const theme = SHADCN_THEMES.find(t => t.name === matchedTheme) || SHADCN_THEMES.find(t => t.name === 'blue')!;

  return {
    theme,
    reason: matchReason,
    confidence
  };
}

// Helper functions
function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('');
}

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) * 60; break;
      case g: h = ((b - r) / d + 2) * 60; break;
      case b: h = ((r - g) / d + 4) * 60; break;
    }
  }

  return { h, s, l };
}

function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  return rgbToHsl(r, g, b);
}
