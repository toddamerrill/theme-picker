// Maps common WordPress theme CSS patterns to Tailwind utility classes

interface CSSRule {
  property: string;
  value: string;
}

const TAILWIND_MAP: Record<string, Record<string, string>> = {
  display: {
    'flex': 'flex',
    'block': 'block',
    'inline-block': 'inline-block',
    'inline-flex': 'inline-flex',
    'grid': 'grid',
    'none': 'hidden',
  },
  'flex-direction': {
    'row': 'flex-row',
    'column': 'flex-col',
    'row-reverse': 'flex-row-reverse',
    'column-reverse': 'flex-col-reverse',
  },
  'align-items': {
    'center': 'items-center',
    'flex-start': 'items-start',
    'flex-end': 'items-end',
    'stretch': 'items-stretch',
    'baseline': 'items-baseline',
  },
  'justify-content': {
    'center': 'justify-center',
    'flex-start': 'justify-start',
    'flex-end': 'justify-end',
    'space-between': 'justify-between',
    'space-around': 'justify-around',
    'space-evenly': 'justify-evenly',
  },
  'text-align': {
    'center': 'text-center',
    'left': 'text-left',
    'right': 'text-right',
    'justify': 'text-justify',
  },
  'font-weight': {
    '300': 'font-light',
    '400': 'font-normal',
    '500': 'font-medium',
    '600': 'font-semibold',
    '700': 'font-bold',
    '800': 'font-extrabold',
    '900': 'font-black',
    'bold': 'font-bold',
    'normal': 'font-normal',
  },
  position: {
    'relative': 'relative',
    'absolute': 'absolute',
    'fixed': 'fixed',
    'sticky': 'sticky',
    'static': 'static',
  },
  overflow: {
    'hidden': 'overflow-hidden',
    'auto': 'overflow-auto',
    'scroll': 'overflow-scroll',
    'visible': 'overflow-visible',
  },
  'text-decoration': {
    'none': 'no-underline',
    'underline': 'underline',
    'line-through': 'line-through',
  },
  'border-radius': {
    '0': 'rounded-none',
    '2px': 'rounded-sm',
    '4px': 'rounded',
    '6px': 'rounded-md',
    '8px': 'rounded-lg',
    '12px': 'rounded-xl',
    '16px': 'rounded-2xl',
    '9999px': 'rounded-full',
    '50%': 'rounded-full',
  },
};

const PX_TO_TAILWIND: Record<string, string> = {
  '0': '0',
  '1px': 'px',
  '2px': '0.5',
  '4px': '1',
  '6px': '1.5',
  '8px': '2',
  '10px': '2.5',
  '12px': '3',
  '14px': '3.5',
  '16px': '4',
  '20px': '5',
  '24px': '6',
  '28px': '7',
  '32px': '8',
  '36px': '9',
  '40px': '10',
  '48px': '12',
  '56px': '14',
  '64px': '16',
  '80px': '20',
  '96px': '24',
  '128px': '32',
  '160px': '40',
  '192px': '48',
  '224px': '56',
  '256px': '64',
};

const FONT_SIZE_MAP: Record<string, string> = {
  '12px': 'text-xs',
  '14px': 'text-sm',
  '16px': 'text-base',
  '18px': 'text-lg',
  '20px': 'text-xl',
  '24px': 'text-2xl',
  '30px': 'text-3xl',
  '36px': 'text-4xl',
  '48px': 'text-5xl',
  '60px': 'text-6xl',
  '72px': 'text-7xl',
};

export function cssPropertyToTailwind(property: string, value: string): string | null {
  // Direct map lookup
  if (TAILWIND_MAP[property]?.[value]) {
    return TAILWIND_MAP[property][value];
  }

  // Spacing properties
  const spacingProp = getSpacingPrefix(property);
  if (spacingProp) {
    const tw = PX_TO_TAILWIND[value];
    if (tw) return `${spacingProp}-${tw}`;
    const remMatch = value.match(/^([\d.]+)rem$/);
    if (remMatch) {
      const px = Math.round(parseFloat(remMatch[1]) * 16);
      const twPx = PX_TO_TAILWIND[`${px}px`];
      if (twPx) return `${spacingProp}-${twPx}`;
    }
  }

  // Font size
  if (property === 'font-size' && FONT_SIZE_MAP[value]) {
    return FONT_SIZE_MAP[value];
  }

  // Width/height percentages and common values
  if (property === 'width') {
    if (value === '100%') return 'w-full';
    if (value === '50%') return 'w-1/2';
    if (value === '33.333%' || value === '33%') return 'w-1/3';
    if (value === '25%') return 'w-1/4';
    if (value === '75%') return 'w-3/4';
    if (value === '100vw') return 'w-screen';
    if (value === 'auto') return 'w-auto';
  }

  if (property === 'height') {
    if (value === '100%') return 'h-full';
    if (value === '100vh') return 'h-screen';
    if (value === 'auto') return 'h-auto';
  }

  return null; // Unmappable — keep in CSS
}

export function analyzeStylesheet(css: string): {
  mapped: Record<string, string>;
  unmapped: string[];
  customProperties: string[];
} {
  const mapped: Record<string, string> = {};
  const unmapped: string[] = [];
  const customProperties: string[] = [];

  // Extract CSS custom properties
  const varMatches = css.match(/--[\w-]+:\s*[^;]+/g) || [];
  varMatches.forEach(v => customProperties.push(v.trim()));

  // Parse rule blocks (simplified)
  const ruleBlocks = css.match(/([^{}]+)\{([^{}]+)\}/g) || [];
  for (const block of ruleBlocks) {
    const match = block.match(/([^{}]+)\{([^{}]+)\}/);
    if (!match) continue;
    const selector = match[1].trim();
    const declarations = match[2].split(';').map(d => d.trim()).filter(Boolean);

    for (const decl of declarations) {
      const [prop, ...vals] = decl.split(':');
      if (!prop || !vals.length) continue;
      const value = vals.join(':').trim();
      const twClass = cssPropertyToTailwind(prop.trim(), value);
      if (twClass) {
        mapped[`${selector} { ${prop.trim()}: ${value} }`] = twClass;
      } else {
        unmapped.push(`${selector} { ${decl} }`);
      }
    }
  }

  return { mapped, unmapped, customProperties };
}

function getSpacingPrefix(property: string): string | null {
  const map: Record<string, string> = {
    'margin': 'm',
    'margin-top': 'mt',
    'margin-right': 'mr',
    'margin-bottom': 'mb',
    'margin-left': 'ml',
    'padding': 'p',
    'padding-top': 'pt',
    'padding-right': 'pr',
    'padding-bottom': 'pb',
    'padding-left': 'pl',
    'gap': 'gap',
    'row-gap': 'gap-y',
    'column-gap': 'gap-x',
  };
  return map[property] || null;
}
