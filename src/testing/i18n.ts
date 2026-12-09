import { ModuleWithProviders } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideTranslocoMessageformat } from '@jsverse/transloco-messageformat';

import en from '@i18n/en.json';
import es from '@i18n/es.json';
import ptBR from '@i18n/pt-BR.json';

export function translocoTesting(): ModuleWithProviders<TranslocoTestingModule> {
  const testing = TranslocoTestingModule.forRoot({
    langs: { 'pt-BR': ptBR, en, es },
    translocoConfig: { availableLangs: ['pt-BR', 'en', 'es'], defaultLang: 'pt-BR' },
    preloadLangs: true,
  });
  return {
    ...testing,
    providers: [...(testing.providers ?? []), provideTranslocoMessageformat()],
  };
}
