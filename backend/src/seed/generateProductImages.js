const fs = require('fs');
const path = require('path');

const SEED_IMG_DIR = path.resolve(__dirname, '../../uploads/seed');

const CATEGORY_THEMES = {
  'Eco-friendly Drinkware': {
    bg: '#EDF5F0',
    accent: '#1B4332',
    secondary: '#74C69D',
    gold: '#C59B27',
    icon: 'bottle',
  },
  'Sustainable Stationery': {
    bg: '#F4F1EA',
    accent: '#2D6A4F',
    secondary: '#A3B18A',
    gold: '#B68D40',
    icon: 'notebook',
  },
  'Reusable Bags': {
    bg: '#EFF4EE',
    accent: '#1B4332',
    secondary: '#84A98C',
    gold: '#C59B27',
    icon: 'tote',
  },
  'Green Gifts': {
    bg: '#EAF4EC',
    accent: '#2D6A4F',
    secondary: '#52B788',
    gold: '#B68D40',
    icon: 'plant',
  },
  'Organic Wellness': {
    bg: '#F6F3EB',
    accent: '#344E41',
    secondary: '#A3B18A',
    gold: '#C59B27',
    icon: 'wellness',
  },
  'Sustainable Lifestyle': {
    bg: '#EEF3F0',
    accent: '#1B4332',
    secondary: '#74C69D',
    gold: '#B68D40',
    icon: 'lifestyle',
  },
  'Corporate Gift Sets': {
    bg: '#F2EFE6',
    accent: '#1B4332',
    secondary: '#52796F',
    gold: '#C59B27',
    icon: 'box',
  },
};

const drawIcon = (icon, accent, secondary, gold) => {
  switch (icon) {
    case 'bottle':
      return `
        <rect x="170" y="95" width="60" height="24" rx="6" fill="${gold}"/>
        <rect x="155" y="122" width="90" height="190" rx="22" fill="${accent}"/>
        <rect x="165" y="165" width="70" height="90" rx="10" fill="${secondary}" opacity="0.35"/>
        <path d="M200 185 C215 198 215 222 200 235 C185 222 185 198 200 185 Z" fill="#FAF8F5"/>
        <ellipse cx="200" cy="316" rx="52" ry="8" fill="${accent}" opacity="0.14"/>
      `;
    case 'notebook':
      return `
        <rect x="135" y="100" width="130" height="195" rx="12" fill="${accent}"/>
        <rect x="148" y="100" width="10" height="195" fill="${gold}"/>
        <rect x="172" y="135" width="74" height="44" rx="6" fill="#FAF8F5" opacity="0.92"/>
        <line x1="184" y1="152" x2="234" y2="152" stroke="${accent}" stroke-width="3" stroke-linecap="round"/>
        <line x1="184" y1="164" x2="220" y2="164" stroke="${secondary}" stroke-width="3" stroke-linecap="round"/>
        <rect x="276" y="125" width="12" height="150" rx="6" fill="${gold}"/>
        <polygon points="276,275 288,275 282,292" fill="${accent}"/>
      `;
    case 'tote':
      return `
        <path d="M165 140 C165 92 235 92 235 140" fill="none" stroke="${gold}" stroke-width="10" stroke-linecap="round"/>
        <path d="M128 140 L272 140 L284 295 C284 303 278 310 270 310 L130 310 C122 310 116 303 116 295 Z" fill="${accent}"/>
        <circle cx="200" cy="222" r="36" fill="${secondary}" opacity="0.32"/>
        <path d="M200 198 C218 210 218 235 200 248 C182 235 182 210 200 198 Z" fill="#FAF8F5"/>
      `;
    case 'plant':
      return `
        <path d="M150 210 L250 210 L236 302 C234 310 227 315 219 315 L181 315 C173 315 166 310 164 302 Z" fill="${gold}"/>
        <rect x="142" y="196" width="116" height="18" rx="6" fill="${accent}"/>
        <path d="M200 196 L200 130" stroke="${accent}" stroke-width="6" stroke-linecap="round"/>
        <path d="M200 168 C168 164 152 138 166 118 C186 122 200 144 200 168 Z" fill="${secondary}"/>
        <path d="M200 150 C232 146 248 120 234 100 C214 104 200 126 200 150 Z" fill="${accent}"/>
      `;
    case 'wellness':
      return `
        <rect x="142" y="150" width="116" height="145" rx="22" fill="${accent}"/>
        <rect x="160" y="128" width="80" height="24" rx="8" fill="${gold}"/>
        <rect x="160" y="185" width="80" height="72" rx="10" fill="#FAF8F5" opacity="0.95"/>
        <path d="M200 198 C212 212 212 232 200 244 C188 232 188 212 200 198 Z" fill="${secondary}"/>
      `;
    case 'lifestyle':
      return `
        <circle cx="200" cy="205" r="76" fill="${secondary}" opacity="0.32"/>
        <rect x="144" y="145" width="112" height="120" rx="18" fill="${accent}"/>
        <rect x="160" y="162" width="80" height="40" rx="8" fill="${gold}" opacity="0.9"/>
        <circle cx="200" cy="232" r="14" fill="#FAF8F5"/>
      `;
    case 'box':
    default:
      return `
        <rect x="122" y="158" width="156" height="132" rx="12" fill="${accent}"/>
        <rect x="114" y="132" width="172" height="34" rx="8" fill="${secondary}"/>
        <rect x="188" y="132" width="24" height="158" fill="${gold}"/>
        <path d="M200 132 C180 105 152 114 168 132 Z" fill="${gold}"/>
        <path d="M200 132 C220 105 248 114 232 132 Z" fill="${gold}"/>
      `;
  }
};

const createProductSvg = (code, categoryName, shortLabel) => {
  const theme = CATEGORY_THEMES[categoryName] || CATEGORY_THEMES['Corporate Gift Sets'];
  const escapedLabel = shortLabel.replace(/&/g, '&amp;').replace(/</g, '&lt;').slice(0, 28);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  <defs>
    <radialGradient id="glow-${code}" cx="50%" cy="42%" r="55%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.95"/>
      <stop offset="100%" stop-color="${theme.bg}" stop-opacity="1"/>
    </radialGradient>
  </defs>
  <rect width="400" height="400" fill="url(#glow-${code})"/>
  <circle cx="200" cy="205" r="128" fill="${theme.secondary}" opacity="0.14"/>
  ${drawIcon(theme.icon, theme.accent, theme.secondary, theme.gold)}
  <rect x="28" y="28" width="86" height="26" rx="13" fill="#FAF8F5" stroke="${theme.secondary}" stroke-width="1.2"/>
  <text x="71" y="45" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="700" fill="${theme.accent}" text-anchor="middle">${code}</text>
  <text x="200" y="362" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="600" fill="${theme.accent}" text-anchor="middle">${escapedLabel}</text>
</svg>`;
};

const ensureSeedProductImage = async (code, categoryName, productName) => {
  if (!fs.existsSync(SEED_IMG_DIR)) {
    fs.mkdirSync(SEED_IMG_DIR, { recursive: true });
  }
  const filename = `${code.toLowerCase()}.svg`;
  const filePath = path.join(SEED_IMG_DIR, filename);
  const svg = createProductSvg(code, categoryName, productName);
  await fs.promises.writeFile(filePath, svg, 'utf8');
  return `/uploads/seed/${filename}`;
};

module.exports = {
  ensureSeedProductImage,
};
