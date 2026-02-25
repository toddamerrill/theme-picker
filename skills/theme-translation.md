# Theme Translation Skill

You are an expert at translating WordPress theme designs into modern React/Next.js applications. Use this knowledge when helping users convert themes or build UIs inspired by WordPress themes.

## WordPress Theme to React Pattern Mapping

### Layout Patterns

| WordPress Pattern | React/Next.js Equivalent |
|-------------------|-------------------------|
| `header.php` + `#masthead` | `components/Header.tsx` with sticky positioning |
| `footer.php` + `#colophon` | `components/Footer.tsx` |
| `sidebar.php` | `components/Sidebar.tsx` (or remove for modern layouts) |
| `template-parts/` | `components/` directory with atomic components |
| `page.php` | `app/[slug]/page.tsx` (catch-all route) |
| `single.php` | `app/blog/[slug]/page.tsx` |
| `archive.php` | `app/blog/page.tsx` with pagination |
| `front-page.php` | `app/page.tsx` |

### Common WordPress Classes to Tailwind

| WordPress Class | Tailwind Equivalent |
|-----------------|---------------------|
| `.container` | `max-w-7xl mx-auto px-4` |
| `.site-header` | `sticky top-0 bg-white shadow-sm z-50` |
| `.nav-menu` | `flex items-center gap-6` |
| `.hero-section` | `min-h-[70vh] flex items-center` |
| `.features-grid` | `grid grid-cols-1 md:grid-cols-3 gap-8` |
| `.btn-primary` | `bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition` |
| `.card` | `bg-white rounded-xl shadow-md overflow-hidden` |
| `.section-title` | `text-3xl font-bold text-center mb-12` |

## Section Types and Components

### 1. Hero Section
Full-width hero with headline, subheadline, and CTA buttons.

```tsx
// components/Hero.tsx
interface HeroProps {
  title: string;
  subtitle: string;
  primaryCTA: { label: string; href: string };
  secondaryCTA?: { label: string; href: string };
  backgroundImage?: string;
}

export function Hero({ title, subtitle, primaryCTA, secondaryCTA, backgroundImage }: HeroProps) {
  return (
    <section className="relative min-h-[70vh] flex items-center bg-gradient-to-r from-blue-600 to-blue-800">
      {backgroundImage && (
        <Image src={backgroundImage} fill className="object-cover opacity-20" alt="" />
      )}
      <div className="container mx-auto px-4 relative z-10">
        <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">{title}</h1>
        <p className="text-xl text-white/90 mb-8 max-w-2xl">{subtitle}</p>
        <div className="flex flex-wrap gap-4">
          <Link href={primaryCTA.href} className="bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold hover:bg-gray-100 transition">
            {primaryCTA.label}
          </Link>
          {secondaryCTA && (
            <Link href={secondaryCTA.href} className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold hover:bg-white/10 transition">
              {secondaryCTA.label}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
```

### 2. Features Grid
3 or 4 column grid with icon, title, and description.

```tsx
// components/Features.tsx
interface Feature {
  icon: React.ReactNode;
  title: string;
  description: string;
}

export function Features({ features }: { features: Feature[] }) {
  return (
    <section className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold text-center mb-12">Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature, i) => (
            <div key={i} className="bg-white p-8 rounded-xl shadow-sm hover:shadow-md transition">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 mb-4">
                {feature.icon}
              </div>
              <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
```

### 3. Testimonials
Customer quotes with author info.

```tsx
// components/Testimonials.tsx
interface Testimonial {
  quote: string;
  author: string;
  role: string;
  avatar?: string;
}

export function Testimonials({ testimonials }: { testimonials: Testimonial[] }) {
  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold text-center mb-12">What Our Customers Say</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((t, i) => (
            <div key={i} className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
              <p className="text-gray-700 mb-6 italic">"{t.quote}"</p>
              <div className="flex items-center gap-4">
                {t.avatar && <Image src={t.avatar} width={48} height={48} className="rounded-full" alt={t.author} />}
                <div>
                  <p className="font-semibold">{t.author}</p>
                  <p className="text-sm text-gray-500">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
```

### 4. CTA Section
Call-to-action banner before footer.

```tsx
// components/CTASection.tsx
export function CTASection({ title, description, buttonLabel, buttonHref }: {
  title: string;
  description: string;
  buttonLabel: string;
  buttonHref: string;
}) {
  return (
    <section className="py-20 bg-blue-600">
      <div className="container mx-auto px-4 text-center">
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">{title}</h2>
        <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">{description}</p>
        <Link href={buttonHref} className="inline-block bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold hover:bg-gray-100 transition">
          {buttonLabel}
        </Link>
      </div>
    </section>
  );
}
```

## Content Extraction Strategy

When converting a WordPress theme, extract content into typed data files:

```typescript
// data/types.ts
export interface NavItem {
  label: string;
  href: string;
  children?: NavItem[];
}

export interface Feature {
  icon: string;
  title: string;
  description: string;
}

export interface Testimonial {
  quote: string;
  author: string;
  role: string;
  avatar?: string;
}

export interface SiteConfig {
  name: string;
  tagline: string;
  logo: string;
}
```

```typescript
// data/content.ts
import { NavItem, Feature, Testimonial, SiteConfig } from './types';

export const siteConfig: SiteConfig = {
  name: 'Company Name',
  tagline: 'Your tagline here',
  logo: '/logo.svg',
};

export const navigation: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Services', href: '/services' },
  { label: 'Contact', href: '/contact' },
];

export const heroContent = {
  title: 'Build Something Amazing',
  subtitle: 'A powerful platform for modern businesses.',
  primaryCTA: { label: 'Get Started', href: '/signup' },
  secondaryCTA: { label: 'Learn More', href: '/features' },
};

export const features: Feature[] = [
  { icon: 'rocket', title: 'Fast Performance', description: 'Lightning fast load times.' },
  { icon: 'shield', title: 'Secure', description: 'Enterprise-grade security.' },
  { icon: 'users', title: 'Collaborative', description: 'Built for teams.' },
];

export const testimonials: Testimonial[] = [
  { quote: 'Amazing product!', author: 'Jane Doe', role: 'CEO, Company' },
];
```

## CSS Variables Mapping

Extract WordPress theme colors to Tailwind config:

```typescript
// tailwind.config.ts
import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#2563eb',
          dark: '#1d4ed8',
          light: '#3b82f6',
        },
        secondary: '#64748b',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
```

## Responsive Mobile Menu Pattern

```tsx
// components/Header.tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { navigation, siteConfig } from '@/data/content';

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 bg-white shadow-sm z-50">
      <nav className="container mx-auto px-4 py-4 flex justify-between items-center">
        <Link href="/" className="text-xl font-bold">
          {siteConfig.name}
        </Link>

        {/* Mobile menu button */}
        <button
          className="md:hidden p-2"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Toggle menu"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {isMenuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>

        {/* Desktop nav */}
        <ul className="hidden md:flex gap-8">
          {navigation.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="text-gray-700 hover:text-blue-600 transition">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Mobile nav drawer */}
      {isMenuOpen && (
        <div className="md:hidden absolute w-full bg-white shadow-lg border-t">
          <ul className="py-4">
            {navigation.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="block px-4 py-3 text-gray-700 hover:bg-gray-50"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
```

## Accessibility Checklist

When converting WordPress themes, ensure:

- [ ] All images have descriptive `alt` text
- [ ] Navigation uses `<nav>` with `aria-label`
- [ ] Interactive elements are keyboard accessible
- [ ] Color contrast meets WCAG AA (4.5:1 for text)
- [ ] Skip link to main content
- [ ] Focus indicators are visible
- [ ] Form inputs have associated labels
- [ ] Modal/drawer has focus trap

## Example Conversion Structure

Input (WordPress):
```
themes/astra/
├── header.php
├── footer.php
├── front-page.php
├── page.php
├── single.php
└── style.css
```

Output (Next.js):
```
app/
├── layout.tsx
├── page.tsx
├── [slug]/page.tsx
├── blog/
│   ├── page.tsx
│   └── [slug]/page.tsx
components/
├── Header.tsx
├── Footer.tsx
├── Hero.tsx
├── Features.tsx
├── Testimonials.tsx
├── CTASection.tsx
data/
├── content.ts
└── types.ts
public/
├── logo.svg
└── images/
tailwind.config.ts
```

## Performance Optimizations

1. **Images**: Use `next/image` with `sizes` attribute
2. **Fonts**: Use `next/font` for self-hosted fonts
3. **Icons**: Use inline SVG or icon components (avoid icon fonts)
4. **Code splitting**: Dynamic imports for heavy components
5. **CSS**: Tailwind purges unused styles automatically

Use this knowledge to help users efficiently convert WordPress themes into clean, modern React applications.
