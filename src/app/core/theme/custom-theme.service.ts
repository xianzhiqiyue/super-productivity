import { inject, Injectable } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Log } from '../log';

export interface CustomTheme {
  id: string;
  name: string;
  url: string;
  requiredMode?: 'dark' | 'light' | 'system';
}

export const AVAILABLE_CUSTOM_THEMES: CustomTheme[] = [
  {
    id: 'default',
    name: 'Default',
    url: '',
    requiredMode: 'system',
  },
];

@Injectable({ providedIn: 'root' })
export class CustomThemeService {
  private document = inject<Document>(DOCUMENT);
  private currentThemeLinkElement: HTMLLinkElement | null = null;

  loadTheme(themeId: string): void {
    const theme = AVAILABLE_CUSTOM_THEMES.find((t) => t.id === themeId);

    // Remove existing theme first so deleted legacy themes reliably fall back to
    // the built-in styling instead of leaving stale custom CSS attached.
    this.unloadCurrentTheme();

    if (!theme) {
      Log.err(`Theme with id ${themeId} not found. Falling back to default theme.`);
      return;
    }

    // If default theme, no need to load external CSS
    if (theme.id === 'default' || !theme.url) {
      return;
    }

    // Create new link element for theme
    const linkElement = this.document.createElement('link');
    linkElement.rel = 'stylesheet';
    linkElement.href = theme.url;
    linkElement.id = 'custom-theme-stylesheet';

    // Add to head
    this.document.head.appendChild(linkElement);
    this.currentThemeLinkElement = linkElement;
  }

  unloadCurrentTheme(): void {
    if (this.currentThemeLinkElement) {
      this.currentThemeLinkElement.remove();
      this.currentThemeLinkElement = null;
    }

    // Also remove any existing custom theme stylesheets
    const existingThemeLink = this.document.getElementById('custom-theme-stylesheet');
    if (existingThemeLink) {
      existingThemeLink.remove();
    }
  }

  getAvailableThemes(): CustomTheme[] {
    return AVAILABLE_CUSTOM_THEMES;
  }
}
