import { DOCUMENT, Injectable, inject, signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { Observable } from 'rxjs';

import { DEFAULT_LANGUAGE, Language, isLanguage, matchLanguage } from './languages';

export const LANGUAGE_STORAGE_KEY = 'tm.lang';

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly transloco = inject(TranslocoService);
  private readonly document = inject(DOCUMENT);
  private readonly language = signal<Language>(DEFAULT_LANGUAGE);

  readonly current = this.language.asReadonly();

  init(): Observable<unknown> {
    const lang = this.detect();
    this.apply(lang);
    return this.transloco.load(lang);
  }

  change(lang: Language): void {
    this.document.defaultView?.localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
    this.apply(lang);
  }

  private apply(lang: Language): void {
    this.transloco.setActiveLang(lang);
    this.document.documentElement.lang = lang;
    this.language.set(lang);
  }

  private detect(): Language {
    const view = this.document.defaultView;
    const saved = view?.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (isLanguage(saved)) return saved;

    for (const tag of view?.navigator.languages ?? []) {
      const match = matchLanguage(tag);
      if (match) return match;
    }

    return DEFAULT_LANGUAGE;
  }
}
