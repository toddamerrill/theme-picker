// shadcn/ui theme definitions
// Based on https://ui.shadcn.com/themes

export interface ShadcnTheme {
  name: string;
  label: string;
  colors: {
    background: string;
    foreground: string;
    card: string;
    cardForeground: string;
    primary: string;
    primaryForeground: string;
    secondary: string;
    secondaryForeground: string;
    muted: string;
    mutedForeground: string;
    accent: string;
    accentForeground: string;
    border: string;
    ring: string;
  };
  radius: string;
  style: 'default' | 'new-york';
}

export const SHADCN_THEMES: ShadcnTheme[] = [
  // Zinc (Default)
  {
    name: 'zinc',
    label: 'Zinc',
    style: 'default',
    radius: '0.5rem',
    colors: {
      background: '#ffffff',
      foreground: '#09090b',
      card: '#ffffff',
      cardForeground: '#09090b',
      primary: '#18181b',
      primaryForeground: '#fafafa',
      secondary: '#f4f4f5',
      secondaryForeground: '#18181b',
      muted: '#f4f4f5',
      mutedForeground: '#71717a',
      accent: '#f4f4f5',
      accentForeground: '#18181b',
      border: '#e4e4e7',
      ring: '#18181b',
    },
  },
  // Slate
  {
    name: 'slate',
    label: 'Slate',
    style: 'default',
    radius: '0.5rem',
    colors: {
      background: '#ffffff',
      foreground: '#020617',
      card: '#ffffff',
      cardForeground: '#020617',
      primary: '#0f172a',
      primaryForeground: '#f8fafc',
      secondary: '#f1f5f9',
      secondaryForeground: '#0f172a',
      muted: '#f1f5f9',
      mutedForeground: '#64748b',
      accent: '#f1f5f9',
      accentForeground: '#0f172a',
      border: '#e2e8f0',
      ring: '#020617',
    },
  },
  // Stone
  {
    name: 'stone',
    label: 'Stone',
    style: 'default',
    radius: '0.5rem',
    colors: {
      background: '#ffffff',
      foreground: '#0c0a09',
      card: '#ffffff',
      cardForeground: '#0c0a09',
      primary: '#1c1917',
      primaryForeground: '#fafaf9',
      secondary: '#f5f5f4',
      secondaryForeground: '#1c1917',
      muted: '#f5f5f4',
      mutedForeground: '#78716c',
      accent: '#f5f5f4',
      accentForeground: '#1c1917',
      border: '#e7e5e4',
      ring: '#0c0a09',
    },
  },
  // Gray
  {
    name: 'gray',
    label: 'Gray',
    style: 'default',
    radius: '0.5rem',
    colors: {
      background: '#ffffff',
      foreground: '#030712',
      card: '#ffffff',
      cardForeground: '#030712',
      primary: '#111827',
      primaryForeground: '#f9fafb',
      secondary: '#f3f4f6',
      secondaryForeground: '#111827',
      muted: '#f3f4f6',
      mutedForeground: '#6b7280',
      accent: '#f3f4f6',
      accentForeground: '#111827',
      border: '#e5e7eb',
      ring: '#030712',
    },
  },
  // Neutral
  {
    name: 'neutral',
    label: 'Neutral',
    style: 'default',
    radius: '0.5rem',
    colors: {
      background: '#ffffff',
      foreground: '#0a0a0a',
      card: '#ffffff',
      cardForeground: '#0a0a0a',
      primary: '#171717',
      primaryForeground: '#fafafa',
      secondary: '#f5f5f5',
      secondaryForeground: '#171717',
      muted: '#f5f5f5',
      mutedForeground: '#737373',
      accent: '#f5f5f5',
      accentForeground: '#171717',
      border: '#e5e5e5',
      ring: '#0a0a0a',
    },
  },
  // Red
  {
    name: 'red',
    label: 'Red',
    style: 'default',
    radius: '0.5rem',
    colors: {
      background: '#ffffff',
      foreground: '#0a0a0a',
      card: '#ffffff',
      cardForeground: '#0a0a0a',
      primary: '#dc2626',
      primaryForeground: '#fef2f2',
      secondary: '#f5f5f5',
      secondaryForeground: '#171717',
      muted: '#f5f5f5',
      mutedForeground: '#737373',
      accent: '#f5f5f5',
      accentForeground: '#171717',
      border: '#e5e5e5',
      ring: '#dc2626',
    },
  },
  // Rose
  {
    name: 'rose',
    label: 'Rose',
    style: 'default',
    radius: '0.5rem',
    colors: {
      background: '#ffffff',
      foreground: '#0a0a0a',
      card: '#ffffff',
      cardForeground: '#0a0a0a',
      primary: '#e11d48',
      primaryForeground: '#fff1f2',
      secondary: '#f5f5f5',
      secondaryForeground: '#171717',
      muted: '#f5f5f5',
      mutedForeground: '#737373',
      accent: '#f5f5f5',
      accentForeground: '#171717',
      border: '#e5e5e5',
      ring: '#e11d48',
    },
  },
  // Orange
  {
    name: 'orange',
    label: 'Orange',
    style: 'default',
    radius: '0.5rem',
    colors: {
      background: '#ffffff',
      foreground: '#0a0a0a',
      card: '#ffffff',
      cardForeground: '#0a0a0a',
      primary: '#ea580c',
      primaryForeground: '#fff7ed',
      secondary: '#f5f5f5',
      secondaryForeground: '#171717',
      muted: '#f5f5f5',
      mutedForeground: '#737373',
      accent: '#f5f5f5',
      accentForeground: '#171717',
      border: '#e5e5e5',
      ring: '#ea580c',
    },
  },
  // Green
  {
    name: 'green',
    label: 'Green',
    style: 'default',
    radius: '0.5rem',
    colors: {
      background: '#ffffff',
      foreground: '#0a0a0a',
      card: '#ffffff',
      cardForeground: '#0a0a0a',
      primary: '#16a34a',
      primaryForeground: '#f0fdf4',
      secondary: '#f5f5f5',
      secondaryForeground: '#171717',
      muted: '#f5f5f5',
      mutedForeground: '#737373',
      accent: '#f5f5f5',
      accentForeground: '#171717',
      border: '#e5e5e5',
      ring: '#16a34a',
    },
  },
  // Blue
  {
    name: 'blue',
    label: 'Blue',
    style: 'default',
    radius: '0.5rem',
    colors: {
      background: '#ffffff',
      foreground: '#0a0a0a',
      card: '#ffffff',
      cardForeground: '#0a0a0a',
      primary: '#2563eb',
      primaryForeground: '#eff6ff',
      secondary: '#f5f5f5',
      secondaryForeground: '#171717',
      muted: '#f5f5f5',
      mutedForeground: '#737373',
      accent: '#f5f5f5',
      accentForeground: '#171717',
      border: '#e5e5e5',
      ring: '#2563eb',
    },
  },
  // Yellow
  {
    name: 'yellow',
    label: 'Yellow',
    style: 'default',
    radius: '0.5rem',
    colors: {
      background: '#ffffff',
      foreground: '#0a0a0a',
      card: '#ffffff',
      cardForeground: '#0a0a0a',
      primary: '#ca8a04',
      primaryForeground: '#fefce8',
      secondary: '#f5f5f5',
      secondaryForeground: '#171717',
      muted: '#f5f5f5',
      mutedForeground: '#737373',
      accent: '#f5f5f5',
      accentForeground: '#171717',
      border: '#e5e5e5',
      ring: '#ca8a04',
    },
  },
  // Violet
  {
    name: 'violet',
    label: 'Violet',
    style: 'default',
    radius: '0.5rem',
    colors: {
      background: '#ffffff',
      foreground: '#0a0a0a',
      card: '#ffffff',
      cardForeground: '#0a0a0a',
      primary: '#7c3aed',
      primaryForeground: '#f5f3ff',
      secondary: '#f5f5f5',
      secondaryForeground: '#171717',
      muted: '#f5f5f5',
      mutedForeground: '#737373',
      accent: '#f5f5f5',
      accentForeground: '#171717',
      border: '#e5e5e5',
      ring: '#7c3aed',
    },
  },
  // New York Style variants
  {
    name: 'zinc-ny',
    label: 'Zinc (New York)',
    style: 'new-york',
    radius: '0.5rem',
    colors: {
      background: '#ffffff',
      foreground: '#09090b',
      card: '#ffffff',
      cardForeground: '#09090b',
      primary: '#18181b',
      primaryForeground: '#fafafa',
      secondary: '#f4f4f5',
      secondaryForeground: '#18181b',
      muted: '#f4f4f5',
      mutedForeground: '#71717a',
      accent: '#f4f4f5',
      accentForeground: '#18181b',
      border: '#e4e4e7',
      ring: '#a1a1aa',
    },
  },
  {
    name: 'blue-ny',
    label: 'Blue (New York)',
    style: 'new-york',
    radius: '0.375rem',
    colors: {
      background: '#ffffff',
      foreground: '#020817',
      card: '#ffffff',
      cardForeground: '#020817',
      primary: '#2563eb',
      primaryForeground: '#f8fafc',
      secondary: '#f1f5f9',
      secondaryForeground: '#0f172a',
      muted: '#f1f5f9',
      mutedForeground: '#64748b',
      accent: '#f1f5f9',
      accentForeground: '#0f172a',
      border: '#e2e8f0',
      ring: '#2563eb',
    },
  },
  {
    name: 'green-ny',
    label: 'Green (New York)',
    style: 'new-york',
    radius: '0.375rem',
    colors: {
      background: '#ffffff',
      foreground: '#09090b',
      card: '#ffffff',
      cardForeground: '#09090b',
      primary: '#16a34a',
      primaryForeground: '#fafafa',
      secondary: '#f4f4f5',
      secondaryForeground: '#18181b',
      muted: '#f4f4f5',
      mutedForeground: '#71717a',
      accent: '#f4f4f5',
      accentForeground: '#18181b',
      border: '#e4e4e7',
      ring: '#16a34a',
    },
  },
  {
    name: 'violet-ny',
    label: 'Violet (New York)',
    style: 'new-york',
    radius: '0.375rem',
    colors: {
      background: '#ffffff',
      foreground: '#09090b',
      card: '#ffffff',
      cardForeground: '#09090b',
      primary: '#7c3aed',
      primaryForeground: '#fafafa',
      secondary: '#f4f4f5',
      secondaryForeground: '#18181b',
      muted: '#f4f4f5',
      mutedForeground: '#71717a',
      accent: '#f4f4f5',
      accentForeground: '#18181b',
      border: '#e4e4e7',
      ring: '#7c3aed',
    },
  },
];

export function generateShadcnSpec(theme: ShadcnTheme): string {
  return `# ${theme.label} - shadcn/ui Theme Spec

> Generated by WP Theme Importer
> Ready to use with shadcn/ui

---

## Theme Info

| Property | Value |
|----------|-------|
| **Name** | ${theme.label} |
| **Style** | ${theme.style} |
| **Border Radius** | ${theme.radius} |

---

## CSS Variables

Add these to your \`globals.css\`:

\`\`\`css
@layer base {
  :root {
    --background: ${hexToHsl(theme.colors.background)};
    --foreground: ${hexToHsl(theme.colors.foreground)};
    --card: ${hexToHsl(theme.colors.card)};
    --card-foreground: ${hexToHsl(theme.colors.cardForeground)};
    --popover: ${hexToHsl(theme.colors.card)};
    --popover-foreground: ${hexToHsl(theme.colors.cardForeground)};
    --primary: ${hexToHsl(theme.colors.primary)};
    --primary-foreground: ${hexToHsl(theme.colors.primaryForeground)};
    --secondary: ${hexToHsl(theme.colors.secondary)};
    --secondary-foreground: ${hexToHsl(theme.colors.secondaryForeground)};
    --muted: ${hexToHsl(theme.colors.muted)};
    --muted-foreground: ${hexToHsl(theme.colors.mutedForeground)};
    --accent: ${hexToHsl(theme.colors.accent)};
    --accent-foreground: ${hexToHsl(theme.colors.accentForeground)};
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 0 0% 98%;
    --border: ${hexToHsl(theme.colors.border)};
    --input: ${hexToHsl(theme.colors.border)};
    --ring: ${hexToHsl(theme.colors.ring)};
    --radius: ${theme.radius};
  }
}
\`\`\`

---

## Tailwind Config

Add to your \`tailwind.config.ts\`:

\`\`\`typescript
import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};

export default config;
\`\`\`

---

## shadcn/ui Setup Commands

\`\`\`bash
# Initialize shadcn/ui
npx shadcn@latest init

# Add common components
npx shadcn@latest add button
npx shadcn@latest add card
npx shadcn@latest add input
npx shadcn@latest add form
npx shadcn@latest add dialog
npx shadcn@latest add dropdown-menu
npx shadcn@latest add navigation-menu
\`\`\`

---

## Color Preview

| Role | Color | Hex |
|------|-------|-----|
| Primary | ![](https://via.placeholder.com/20/${theme.colors.primary.slice(1)}/${theme.colors.primary.slice(1)}) | \`${theme.colors.primary}\` |
| Background | ![](https://via.placeholder.com/20/${theme.colors.background.slice(1)}/${theme.colors.background.slice(1)}) | \`${theme.colors.background}\` |
| Foreground | ![](https://via.placeholder.com/20/${theme.colors.foreground.slice(1)}/${theme.colors.foreground.slice(1)}) | \`${theme.colors.foreground}\` |
| Secondary | ![](https://via.placeholder.com/20/${theme.colors.secondary.slice(1)}/${theme.colors.secondary.slice(1)}) | \`${theme.colors.secondary}\` |
| Muted | ![](https://via.placeholder.com/20/${theme.colors.muted.slice(1)}/${theme.colors.muted.slice(1)}) | \`${theme.colors.muted}\` |
| Border | ![](https://via.placeholder.com/20/${theme.colors.border.slice(1)}/${theme.colors.border.slice(1)}) | \`${theme.colors.border}\` |

---

*Generated ${new Date().toISOString().split('T')[0]}*
`;
}

// Convert hex to HSL format for CSS variables
function hexToHsl(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }

  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}
