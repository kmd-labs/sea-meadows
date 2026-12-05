import { Injectable, computed, inject, signal } from '@angular/core';
import { ThemeService } from '@kmd/design-system';

/**
 * The app's two looks, as in kmd-labs/watershed: "Atlas" (the design system's light theme, the default) and
 * "Midnight" (its opt-in dark theme). The look follows ThemeService, so a change made in the settings popup shows here
 * too; index.html applies the saved one before the first paint.
 */
export type Look = 'classic' | 'midnight';

export const LOOKS: Look[] = ['classic', 'midnight'];

/** `<app-slug>.theme`, as the design system asks. */
export const THEME_KEY = 'sea-meadows.theme';

/**
 * The two forms of the introduction, chosen after the look: ten cards in a carousel, or one scrolling story whose map
 * changes as the text goes by (as in a story map).
 */
export type IntroFormat = 'cards' | 'scroll';

/** In the order offered: the story first. */
export const FORMATS: IntroFormat[] = ['scroll', 'cards'];

export const FORMAT_KEY = 'sea-meadows.intro';

const savedFormat = (): IntroFormat | null => {
  try {
    const v = localStorage.getItem(FORMAT_KEY);
    return v === 'cards' || v === 'scroll' ? v : null;
  } catch {
    return null;
  }
};

@Injectable({ providedIn: 'root' })
export class LookService {
  private readonly theme = inject(ThemeService);

  readonly look = computed<Look>(() => (this.theme.mode() === 'dark' ? 'midnight' : 'classic'));
  readonly midnight = computed(() => this.look() === 'midnight');
  /** The form of the introduction last chosen (null before the first choice; the cards are the default). */
  readonly format = signal<IntroFormat | null>(savedFormat());

  constructor() {
    try {
      if (localStorage.getItem(THEME_KEY) === 'dark') this.theme.setMode('dark');
    } catch {
      // localStorage unavailable: the default look
    }
  }

  set(look: Look) {
    const mode = look === 'midnight' ? 'dark' : 'light';
    this.theme.setMode(mode);
    LookService.save(mode);
  }

  setFormat(f: IntroFormat) {
    this.format.set(f);
    try {
      localStorage.setItem(FORMAT_KEY, f);
    } catch {
      // the choice lasts for this visit
    }
  }

  /** Remembers the mode (also called by the settings popup; ThemeService itself sets the theme-color). */
  static save(mode: 'light' | 'dark') {
    try {
      localStorage.setItem(THEME_KEY, mode);
    } catch {
      // the look lasts for this visit
    }
  }
}
