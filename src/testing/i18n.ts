import { TranslocoTestingModule } from '@jsverse/transloco';

import en from '@i18n/en.json';
import es from '@i18n/es.json';
import ptBR from '@i18n/pt-BR.json';

export function translocoTesting() {
  return TranslocoTestingModule.forRoot({
    langs: { 'pt-BR': ptBR, en, es },
    translocoConfig: { availableLangs: ['pt-BR', 'en', 'es'], defaultLang: 'pt-BR' },
    preloadLangs: true,
  });
}
