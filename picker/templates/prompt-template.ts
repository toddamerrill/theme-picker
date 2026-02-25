import { WPTheme } from '../../api/themes';

interface SuggestedComponent {
  name: string;
  description: string;
}

export function getPromptTemplate(
  theme: WPTheme,
  layoutType: string,
  components: SuggestedComponent[]
): string {
  const componentList = components.map(c => c.name).join(', ');
  const tags = Object.keys(theme.tags || {});
  const tagList = Object.values(theme.tags || {}).slice(0, 5).join(', ') || 'general';

  const imageGuidance = getImageGuidance(tags, layoutType);
  const heroStyle = getHeroStyle(tags);
  const unsplashTerms = getUnsplashTerms(tags);

  return `I want to build a web application inspired by the WordPress theme "${theme.name}".

## Reference
- Theme Preview: ${theme.preview_url}
- Screenshot: ${theme.screenshot_url}
- Style: ${tagList}
- Layout: ${layoutType}

## Requirements
1. **Framework**: Next.js 14 with App Router, TypeScript, and Tailwind CSS
2. **Components needed**: ${componentList}
3. **Responsive**: Mobile-first, works on all screen sizes
4. **Accessibility**: Semantic HTML, ARIA labels, keyboard navigation
5. **Performance**: Optimize images with next/image, minimal client JS

## Instructions
1. First, visit the theme preview URL and analyze the visual design
2. Create a complete file structure with all components
3. Use Tailwind CSS utilities (no custom CSS unless necessary)
4. Extract all text content into /data/content.ts as TypeScript constants
5. Create TypeScript interfaces in /data/types.ts for all data structures
6. Include a README.md documenting the component tree

## Key Design Elements to Replicate
- Header/navigation style and layout
- Hero section design (if applicable)
- Card/grid layouts
- Color scheme and typography
- Footer structure
- Spacing and visual rhythm

---

## IMPORTANT: Visual Assets & Imagery

This is a visually rich landing page. You MUST include compelling images and backgrounds.

### Hero Section Requirements
${heroStyle}

### Image Sources
Use Unsplash for all images. Include real Unsplash URLs in the code:

**Recommended search terms for this theme:**
${unsplashTerms.map(term => `- "${term}"`).join('\n')}

**Example usage in Next.js:**
\`\`\`tsx
<Image
  src="https://images.unsplash.com/photo-XXXXX?w=1920&q=80"
  alt="Hero background"
  fill
  className="object-cover"
  priority
/>
\`\`\`

### Section-by-Section Image Guidance
${imageGuidance}

### Background Techniques to Use
- **Hero**: Full-bleed background image with dark overlay (bg-black/50) for text readability
- **Feature sections**: Subtle gradients or light textured backgrounds
- **Testimonials**: Soft gradient or branded color background
- **CTA sections**: Bold gradient or contrasting background color
- **Cards**: Consider subtle shadows and hover effects

### Visual Polish Checklist
- [ ] Hero has a full-width background image with overlay
- [ ] At least 3-5 Unsplash images throughout the page
- [ ] Gradient overlays on images for text contrast
- [ ] Consistent image aspect ratios in grids
- [ ] Rounded corners on cards and images (rounded-lg or rounded-xl)
- [ ] Subtle shadows for depth (shadow-md, shadow-lg)
- [ ] Hover states on interactive elements

---

## Output
Provide complete, runnable code for each file. Start with:
1. package.json
2. tsconfig.json
3. tailwind.config.ts
4. app/layout.tsx
5. app/globals.css (include any custom gradients/backgrounds)
6. app/page.tsx
7. All components
8. data/content.ts and data/types.ts (include image URLs here)
9. README.md

Do not use placeholder comments like "// rest of the code here" - provide complete implementations.
Do not use placeholder.com or via.placeholder.com - use real Unsplash URLs.`;
}

function getHeroStyle(tags: string[]): string {
  if (tags.includes('dark')) {
    return `- **Style**: Dark, dramatic hero with high-contrast text
- **Background**: Dark moody image with subtle gradient overlay
- **Text**: Large white/light heading, possibly with gradient text effect
- **CTA**: Bright accent-colored button that pops against dark background`;
  }

  if (tags.includes('minimal') || tags.includes('developer')) {
    return `- **Style**: Clean, minimal hero with lots of whitespace
- **Background**: Subtle gradient or solid light background (no busy images)
- **Text**: Bold typography, possibly oversized
- **CTA**: Simple, understated button design`;
  }

  if (tags.includes('photography') || tags.includes('portfolio')) {
    return `- **Style**: Full-screen dramatic image hero
- **Background**: Stunning full-bleed photograph, edge-to-edge
- **Text**: Overlaid text with dark gradient for readability
- **CTA**: Subtle, possibly outlined button that doesn't compete with imagery`;
  }

  if (tags.includes('business') || tags.includes('corporate')) {
    return `- **Style**: Professional hero with business imagery
- **Background**: Office/team photo or abstract business visual with blue/gradient overlay
- **Text**: Clear, professional headline with subtext
- **CTA**: Strong primary-colored button`;
  }

  // Default
  return `- **Style**: Impactful full-width hero section
- **Background**: Large background image with gradient overlay (from-black/60 to-transparent)
- **Text**: Bold headline (text-4xl md:text-6xl), supporting subtext, clear hierarchy
- **CTA**: Prominent button with hover effect, possibly secondary ghost button`;
}

function getUnsplashTerms(tags: string[]): string[] {
  const terms: string[] = [];

  // Base terms from tags
  if (tags.includes('business') || tags.includes('corporate')) {
    terms.push('modern office', 'business team', 'corporate meeting', 'startup workspace');
  }
  if (tags.includes('portfolio') || tags.includes('photography')) {
    terms.push('creative workspace', 'design studio', 'artistic', 'minimal desk');
  }
  if (tags.includes('e-commerce') || tags.includes('shop')) {
    terms.push('product photography', 'shopping bags', 'retail store', 'luxury items');
  }
  if (tags.includes('food-and-drink') || tags.includes('restaurant')) {
    terms.push('restaurant interior', 'food photography', 'chef cooking', 'dining table');
  }
  if (tags.includes('travel') || tags.includes('adventure')) {
    terms.push('travel landscape', 'adventure hiking', 'exotic destination', 'wanderlust');
  }
  if (tags.includes('fitness') || tags.includes('health')) {
    terms.push('fitness gym', 'healthy lifestyle', 'workout', 'wellness spa');
  }
  if (tags.includes('technology') || tags.includes('developer')) {
    terms.push('technology abstract', 'code on screen', 'modern tech', 'digital innovation');
  }
  if (tags.includes('nature') || tags.includes('environmental')) {
    terms.push('nature landscape', 'forest trees', 'mountain scenery', 'ocean waves');
  }
  if (tags.includes('education') || tags.includes('developer')) {
    terms.push('library books', 'classroom', 'learning', 'university campus');
  }
  if (tags.includes('real-estate')) {
    terms.push('modern house', 'luxury interior', 'architecture', 'home living room');
  }
  if (tags.includes('music') || tags.includes('developer')) {
    terms.push('concert crowd', 'music studio', 'guitar', 'live performance');
  }

  // Default terms if nothing matched
  if (terms.length === 0) {
    terms.push('modern workspace', 'professional team', 'abstract gradient', 'minimal design');
  }

  // Always add some versatile options
  terms.push('team collaboration', 'abstract background');

  return [...new Set(terms)].slice(0, 6); // Dedupe and limit
}

function getImageGuidance(tags: string[], layoutType: string): string {
  const sections: string[] = [];

  // Hero - always needed
  sections.push(`**Hero Section**
- Full-width background image (1920x1080 minimum concept)
- Add dark gradient overlay: \`bg-gradient-to-r from-black/70 via-black/50 to-transparent\`
- Or use: \`bg-gradient-to-b from-transparent to-black/60\` for bottom text`);

  // Features/Services
  if (layoutType.includes('Business') || layoutType.includes('Landing') || layoutType.includes('Multi')) {
    sections.push(`**Features/Services Grid**
- Option A: Icon-based (use Lucide icons, no images needed)
- Option B: Image cards with small preview images (400x300)
- Add subtle hover: \`hover:shadow-xl transition-shadow\``);
  }

  // About/Team
  sections.push(`**About/Team Section**
- Team photos: circular crops with \`rounded-full\`
- Or: Side-by-side layout with large image + text
- Consider: Image on left, content on right (or vice versa)`);

  // Testimonials
  sections.push(`**Testimonials**
- Avatar images: Small circular headshots
- Background: Subtle gradient or brand color at 10% opacity
- Consider quote styling with large quote marks`);

  // Portfolio/Gallery specific
  if (tags.includes('portfolio') || tags.includes('photography')) {
    sections.push(`**Portfolio/Gallery Grid**
- Masonry or uniform grid layout
- Hover overlay with project title
- Use: \`aspect-square\` or \`aspect-video\` for consistency`);
  }

  // E-commerce specific
  if (tags.includes('e-commerce') || tags.includes('shop')) {
    sections.push(`**Product Showcase**
- Clean product images on white/neutral background
- Consistent aspect ratios (1:1 or 4:3)
- Hover zoom effect: \`hover:scale-105 transition-transform\``);
  }

  // CTA Section
  sections.push(`**CTA Section**
- Option A: Bold gradient background (no image)
- Option B: Background image with heavy overlay
- Make the button stand out as the focal point`);

  // Footer
  sections.push(`**Footer**
- Dark background (gray-900 or black)
- Simple, no imagery needed
- Consider subtle top border or gradient fade-in`);

  return sections.join('\n\n');
}
