export type Lang = 'ko' | 'en';

const LANG_STORAGE_KEY = 'esp32-3d-lab:lang';
const RELOAD_STATE_KEY = 'esp32-3d-lab:lang-reload-state';

export interface ReloadPreserveState {
  presetId?: string;
  mode?: string;
  tab?: string;
}

function detectInitialLang(): Lang {
  try {
    const params = new URLSearchParams(window.location.search);
    const urlLang = params.get('lang');
    if (urlLang === 'en' || urlLang === 'ko') {
      window.localStorage.setItem(LANG_STORAGE_KEY, urlLang);
      return urlLang;
    }
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'ko') return saved;
  } catch {
    // ignore storage errors
  }
  return 'ko';
}

let currentLang: Lang = detectInitialLang();

try {
  document.documentElement.lang = currentLang;
} catch {
  // ignore in non-DOM contexts
}

export function getLang(): Lang {
  return currentLang;
}

export function isEn(): boolean {
  return currentLang === 'en';
}

/** Inline bilingual helper: returns English when lang === 'en', Korean otherwise. */
export function t(ko: string, en: string): string {
  return currentLang === 'en' ? en : ko;
}

/** Switch language, persist to localStorage, preserve current view state, and reload cleanly. */
export function switchLang(next: Lang, preserve?: ReloadPreserveState): void {
  if (next === currentLang) return;
  currentLang = next;
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, next);
    if (preserve) {
      window.sessionStorage.setItem(RELOAD_STATE_KEY, JSON.stringify(preserve));
    }
    // Strip ?lang= query param if present so reload uses the new choice
    const url = new URL(window.location.href);
    if (url.searchParams.has('lang')) {
      url.searchParams.set('lang', next);
      window.location.href = url.toString();
      return;
    }
  } catch {
    // ignore storage errors
  }
  window.location.reload();
}

export function consumeReloadPreserveState(): ReloadPreserveState | null {
  try {
    const raw = window.sessionStorage.getItem(RELOAD_STATE_KEY);
    if (!raw) return null;
    window.sessionStorage.removeItem(RELOAD_STATE_KEY);
    return JSON.parse(raw) as ReloadPreserveState;
  } catch {
    return null;
  }
}
