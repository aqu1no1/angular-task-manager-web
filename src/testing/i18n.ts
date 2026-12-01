import { TranslocoTestingModule } from '@jsverse/transloco';

import en from '../../public/i18n/en.json';
import es from '../../public/i18n/es.json';
import ptBR from '../../public/i18n/pt-BR.json';

export function translocoTesting() {
  return TranslocoTestingModule.forRoot({
    langs: { 'pt-BR': ptBR, en, es },
    translocoConfig: { availableLangs: ['pt-BR', 'en', 'es'], defaultLang: 'pt-BR' },
    preloadLangs: true,
  });
}
