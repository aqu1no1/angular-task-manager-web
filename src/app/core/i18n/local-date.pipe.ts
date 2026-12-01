import { Pipe, PipeTransform, inject } from '@angular/core';

import { DateFormat, formatDate } from './format-date';
import { LanguageService } from './language.service';

@Pipe({ name: 'localDate', pure: false })
export class LocalDatePipe implements PipeTransform {
  private readonly language = inject(LanguageService);
  private cacheKey = '';
  private cacheValue = '';

  transform(value: string | Date | null | undefined, format: DateFormat = 'date'): string {
    if (!value) return '';

    const lang = this.language.current();
    const key = `${String(value)}|${format}|${lang}`;
    if (key !== this.cacheKey) {
      this.cacheKey = key;
      this.cacheValue = formatDate(value, lang, format);
    }
    return this.cacheValue;
  }
}
