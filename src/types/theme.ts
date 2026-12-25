export type ThemeId = 'cyberpunk' | 'neon-pink' | 'royal-gold' | 'phantom-red';

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  subtitle: string;
  description: string;
  primaryColor: string;
  primaryHover: string;
  accentColor: string;
  bgGlow: string;
  borderGlow: string;
  gradient: string; // Tailwind gradient classes
  previewColors: [string, string]; // [Color X, Color O]
  // SVG Stone Customization
  xColor: string;
  xGlowColor: string;
  oColor: string;
  oGlowColor: string;
  // Tailwind Utility Classes
  classes: {
    primaryBg: string;
    primaryHoverBg: string;
    primaryText: string;
    primaryBorder: string;
    badgeBg: string;
    badgeText: string;
    badgeDarkBg: string;
    badgeDarkText: string;
    ringColor: string;
    shadowGlow: string;
    boardBorder: string;
    boardShadow: string;
  };
}

export const THEMES: Record<ThemeId, ThemeConfig> = {
  cyberpunk: {
    id: 'cyberpunk',
    name: 'Xanh Cyberpunk',
    subtitle: 'High-Tech Neon · Thế Giới Viễn Tưởng',
    description: 'Phong cách không gian công nghệ tương lai viễn tưởng với ánh sáng neon xanh lơ cyan và hồng điện tử rực rỡ.',
    primaryColor: '#06b6d4', // Cyan-500
    primaryHover: '#0891b2', // Cyan-600
    accentColor: '#00f0ff',
    bgGlow: 'rgba(6, 182, 212, 0.25)',
    borderGlow: 'rgba(6, 182, 212, 0.5)',
    gradient: 'from-cyan-500 via-sky-500 to-blue-600',
    previewColors: ['#00f0ff', '#ff007f'],
    xColor: '#00f0ff',
    xGlowColor: 'rgba(0, 240, 255, 0.95)',
    oColor: '#ff007f',
    oGlowColor: 'rgba(255, 0, 127, 0.95)',
    classes: {
      primaryBg: 'bg-cyan-600',
      primaryHoverBg: 'hover:bg-cyan-500',
      primaryText: 'text-cyan-600 dark:text-cyan-400',
      primaryBorder: 'border-cyan-500',
      badgeBg: 'bg-cyan-50 text-cyan-700',
      badgeText: 'text-cyan-700 dark:text-cyan-300',
      badgeDarkBg: 'dark:bg-cyan-950/50',
      badgeDarkText: 'dark:text-cyan-300',
      ringColor: 'ring-cyan-400',
      shadowGlow: 'shadow-cyan-500/25',
      boardBorder: 'border-cyan-500/40',
      boardShadow: 'shadow-cyan-500/20',
    },
  },
  'neon-pink': {
    id: 'neon-pink',
    name: 'Hồng Neon',
    subtitle: 'Synthwave 80s · Ma Mị & Quyến Rũ',
    description: 'Cảm hứng từ phong cách Synthwave thập niên 80s với màu hồng neon chói lóa kết hợp cùng xanh ngọc hiện đại.',
    primaryColor: '#ec4899', // Pink-500
    primaryHover: '#db2777', // Pink-600
    accentColor: '#ff1493',
    bgGlow: 'rgba(236, 72, 153, 0.25)',
    borderGlow: 'rgba(236, 72, 153, 0.5)',
    gradient: 'from-pink-500 via-fuchsia-500 to-purple-600',
    previewColors: ['#ff2a85', '#00e5ff'],
    xColor: '#ff2a85',
    xGlowColor: 'rgba(255, 42, 133, 0.95)',
    oColor: '#00e5ff',
    oGlowColor: 'rgba(0, 229, 255, 0.95)',
    classes: {
      primaryBg: 'bg-pink-600',
      primaryHoverBg: 'hover:bg-pink-500',
      primaryText: 'text-pink-600 dark:text-pink-400',
      primaryBorder: 'border-pink-500',
      badgeBg: 'bg-pink-50 text-pink-700',
      badgeText: 'text-pink-700 dark:text-pink-300',
      badgeDarkBg: 'dark:bg-pink-950/50',
      badgeDarkText: 'dark:text-pink-300',
      ringColor: 'ring-pink-400',
      shadowGlow: 'shadow-pink-500/25',
      boardBorder: 'border-pink-500/40',
      boardShadow: 'shadow-pink-500/20',
    },
  },
  'royal-gold': {
    id: 'royal-gold',
    name: 'Vàng Hoàng Gia',
    subtitle: 'Vương Giả Quý Tộc · Ánh Kim Lộng Lẫy',
    description: 'Tông màu vàng kim hoàng gia sang trọng, quý phái kết hợp cùng quân cờ ngọc đỏ tạo cảm giác đẳng cấp hoàng cung.',
    primaryColor: '#eab308', // Yellow-500
    primaryHover: '#ca8a04', // Yellow-600
    accentColor: '#fbbf24',
    bgGlow: 'rgba(234, 179, 8, 0.25)',
    borderGlow: 'rgba(234, 179, 8, 0.5)',
    gradient: 'from-amber-400 via-yellow-500 to-amber-600',
    previewColors: ['#fbbf24', '#ef4444'],
    xColor: '#fbbf24',
    xGlowColor: 'rgba(251, 191, 36, 0.95)',
    oColor: '#ef4444',
    oGlowColor: 'rgba(239, 68, 68, 0.95)',
    classes: {
      primaryBg: 'bg-amber-600',
      primaryHoverBg: 'hover:bg-amber-500',
      primaryText: 'text-amber-600 dark:text-amber-400',
      primaryBorder: 'border-amber-500',
      badgeBg: 'bg-amber-50 text-amber-800',
      badgeText: 'text-amber-800 dark:text-amber-300',
      badgeDarkBg: 'dark:bg-amber-950/50',
      badgeDarkText: 'dark:text-amber-300',
      ringColor: 'ring-amber-400',
      shadowGlow: 'shadow-amber-500/25',
      boardBorder: 'border-amber-500/40',
      boardShadow: 'shadow-amber-500/20',
    },
  },
  'phantom-red': {
    id: 'phantom-red',
    name: 'Đỏ Ma Quái',
    subtitle: 'Huyết Nguyệt Huyền Bí · Sức Mạnh Áp Đảo',
    description: 'Sắc đỏ huyết nguyệt ma mị, bùng nổ năng lượng chiến đấu kịch tính và ánh tím huyền bí lạnh lùng.',
    primaryColor: '#dc2626', // Red-600
    primaryHover: '#b91c1c', // Red-700
    accentColor: '#ff1e27',
    bgGlow: 'rgba(220, 38, 38, 0.25)',
    borderGlow: 'rgba(220, 38, 38, 0.5)',
    gradient: 'from-red-600 via-rose-600 to-red-800',
    previewColors: ['#ff2b2b', '#c084fc'],
    xColor: '#ff2b2b',
    xGlowColor: 'rgba(255, 43, 43, 0.95)',
    oColor: '#c084fc',
    oGlowColor: 'rgba(192, 132, 252, 0.95)',
    classes: {
      primaryBg: 'bg-red-600',
      primaryHoverBg: 'hover:bg-red-500',
      primaryText: 'text-red-600 dark:text-red-400',
      primaryBorder: 'border-red-500',
      badgeBg: 'bg-red-50 text-red-700',
      badgeText: 'text-red-700 dark:text-red-300',
      badgeDarkBg: 'dark:bg-red-950/50',
      badgeDarkText: 'dark:text-red-300',
      ringColor: 'ring-red-500',
      shadowGlow: 'shadow-red-500/25',
      boardBorder: 'border-red-500/40',
      boardShadow: 'shadow-red-500/20',
    },
  },
};

export const DEFAULT_THEME_ID: ThemeId = 'cyberpunk';

