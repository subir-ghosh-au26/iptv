/* ── Constants for the IPTV Aggregator ─────────────────── */

export const APP_NAME = 'GlobalTV';
export const APP_TAGLINE = 'Live Television From Every Corner of the World';

/* ── iptv-org API endpoints ────────────────────────────── */
export const IPTV_API = {
  channels: 'https://iptv-org.github.io/api/channels.json',
  streams: 'https://iptv-org.github.io/api/streams.json',
  countries: 'https://iptv-org.github.io/api/countries.json',
  categories: 'https://iptv-org.github.io/api/categories.json',
  languages: 'https://iptv-org.github.io/api/languages.json',
  guides: 'https://iptv-org.github.io/api/guides.json',
};

/* ── Category definitions with icons & colors ──────────── */
export const CATEGORIES = [
  { id: 'news', name: 'News', icon: 'Newspaper', color: '#3b82f6' },
  { id: 'sports', name: 'Sports', icon: 'Trophy', color: '#22c55e' },
  { id: 'music', name: 'Music', icon: 'Music', color: '#ec4899' },
  { id: 'entertainment', name: 'Entertainment', icon: 'Clapperboard', color: '#f59e0b' },
  { id: 'movies', name: 'Movies', icon: 'Film', color: '#8b5cf6' },
  { id: 'kids', name: 'Kids', icon: 'Baby', color: '#06b6d4' },
  { id: 'documentary', name: 'Documentary', icon: 'Compass', color: '#14b8a6' },
  { id: 'religious', name: 'Religious', icon: 'Church', color: '#f97316' },
  { id: 'education', name: 'Education', icon: 'GraduationCap', color: '#6366f1' },
  { id: 'lifestyle', name: 'Lifestyle', icon: 'Heart', color: '#e11d48' },
  { id: 'cooking', name: 'Cooking', icon: 'ChefHat', color: '#ea580c' },
  { id: 'culture', name: 'Culture', icon: 'Palette', color: '#7c3aed' },
  { id: 'general', name: 'General', icon: 'Tv', color: '#64748b' },
  { id: 'shop', name: 'Shopping', icon: 'ShoppingBag', color: '#84cc16' },
  { id: 'travel', name: 'Travel', icon: 'Plane', color: '#0ea5e9' },
  { id: 'weather', name: 'Weather', icon: 'CloudSun', color: '#38bdf8' },
  { id: 'business', name: 'Business', icon: 'Briefcase', color: '#10b981' },
  { id: 'comedy', name: 'Comedy', icon: 'Laugh', color: '#facc15' },
  { id: 'auto', name: 'Auto', icon: 'Car', color: '#ef4444' },
  { id: 'animation', name: 'Animation', icon: 'Sparkles', color: '#d946ef' },
  { id: 'classic', name: 'Classic', icon: 'Clock', color: '#a78bfa' },
  { id: 'science', name: 'Science', icon: 'Atom', color: '#2dd4bf' },
  { id: 'series', name: 'Series', icon: 'LayoutList', color: '#fb923c' },
  { id: 'family', name: 'Family', icon: 'Users', color: '#f472b6' },
  { id: 'outdoor', name: 'Outdoor', icon: 'Mountain', color: '#4ade80' },
  { id: 'legislative', name: 'Legislative', icon: 'Landmark', color: '#94a3b8' },
];

/* ── Featured countries (displayed prominently on home) ── */
export const FEATURED_COUNTRIES = [
  { code: 'US', name: 'United States', flag: '🇺🇸' },
  { code: 'IN', name: 'India', flag: '🇮🇳' },
  { code: 'UK', name: 'United Kingdom', flag: '🇬🇧' },
  { code: 'FR', name: 'France', flag: '🇫🇷' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪' },
  { code: 'ES', name: 'Spain', flag: '🇪🇸' },
  { code: 'BR', name: 'Brazil', flag: '🇧🇷' },
  { code: 'JP', name: 'Japan', flag: '🇯🇵' },
  { code: 'KR', name: 'South Korea', flag: '🇰🇷' },
  { code: 'TR', name: 'Turkey', flag: '🇹🇷' },
  { code: 'IT', name: 'Italy', flag: '🇮🇹' },
  { code: 'RU', name: 'Russia', flag: '🇷🇺' },
  { code: 'MX', name: 'Mexico', flag: '🇲🇽' },
  { code: 'AR', name: 'Argentina', flag: '🇦🇷' },
  { code: 'AU', name: 'Australia', flag: '🇦🇺' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦' },
  { code: 'PK', name: 'Pakistan', flag: '🇵🇰' },
  { code: 'AE', name: 'UAE', flag: '🇦🇪' },
  { code: 'SA', name: 'Saudi Arabia', flag: '🇸🇦' },
  { code: 'EG', name: 'Egypt', flag: '🇪🇬' },
  { code: 'TH', name: 'Thailand', flag: '🇹🇭' },
  { code: 'CL', name: 'Chile', flag: '🇨🇱' },
  { code: 'CO', name: 'Colombia', flag: '🇨🇴' },
  { code: 'PH', name: 'Philippines', flag: '🇵🇭' },
];

/* ── Supported UI languages ────────────────────────────── */
export const LANGUAGES = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'es', name: 'Spanish', nativeName: 'Español' },
  { code: 'fr', name: 'French', nativeName: 'Français' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', rtl: true },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português' },
  { code: 'de', name: 'German', nativeName: 'Deutsch' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский' },
];

/* ── Navigation links ──────────────────────────────────── */
export const NAV_LINKS = [
  { href: '/', label: 'Home', icon: 'Home' },
  { href: '/browse', label: 'Browse', icon: 'Globe' },
  { href: '/search', label: 'Search', icon: 'Search' },
  { href: '/favorites', label: 'Favorites', icon: 'Star' },
  { href: '/schedule', label: 'Schedule', icon: 'Calendar' },
];

/* ── Country code → flag emoji helper ──────────────────── */
export function countryCodeToFlag(code) {
  if (!code || code.length !== 2) return '🌐';
  const codePoints = code
    .toUpperCase()
    .split('')
    .map((c) => 127397 + c.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
}

/* ── Category color helper ─────────────────────────────── */
export function getCategoryColor(categoryId) {
  const cat = CATEGORIES.find((c) => c.id === categoryId);
  return cat?.color || '#64748b';
}

/* ── Get category label ────────────────────────────────── */
export function getCategoryName(categoryId) {
  const cat = CATEGORIES.find((c) => c.id === categoryId);
  return cat?.name || categoryId || 'General';
}
