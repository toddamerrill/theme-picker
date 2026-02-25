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
  const tagList = Object.values(theme.tags || {}).slice(0, 5).join(', ') || 'general';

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

## Output
Provide complete, runnable code for each file. Start with:
1. package.json
2. tsconfig.json
3. tailwind.config.ts
4. app/layout.tsx
5. app/page.tsx
6. All components
7. data/content.ts and data/types.ts
8. README.md

Do not use placeholder comments like "// rest of the code here" - provide complete implementations.`;
}
