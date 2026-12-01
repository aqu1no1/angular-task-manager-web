import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { firstValueFrom } from 'rxjs';

import { translocoTesting } from '../../../testing/i18n';
import { LANGUAGE_STORAGE_KEY, LanguageService } from './language.service';

async function init() {
  const service = TestBed.inject(LanguageService);
  await firstValueFrom(service.init());
  return service;
}

describe('LanguageService', () => {
  let browserLanguages: string[];

  beforeEach(() => {
    localStorage.clear();
    browserLanguages = [];
    Object.defineProperty(navigator, 'languages', {
      configurable: true,
      get: () => browserLanguages,
    });
    TestBed.configureTestingModule({ imports: [translocoTesting()] });
  });

  afterEach(() => {
    Reflect.deleteProperty(navigator, 'languages');
  });

  it('usa o idioma salvo antes do idioma do navegador', async () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'es');
    browserLanguages = ['en-US'];

    const service = await init();

    expect(service.current()).toBe('es');
  });

  it('usa o primeiro idioma do navegador que o app conhece', async () => {
    browserLanguages = ['fr-FR', 'en-US', 'es'];

    const service = await init();

    expect(service.current()).toBe('en');
  });

  it('cai para pt-BR quando nada combina', async () => {
    browserLanguages = ['de-DE'];

    const service = await init();

    expect(service.current()).toBe('pt-BR');
  });

  it('ignora um valor salvo que não é idioma do app', async () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'fr');

    const service = await init();

    expect(service.current()).toBe('pt-BR');
  });

  it('não salva o idioma detectado', async () => {
    browserLanguages = ['en-US'];

    await init();

    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBeNull();
  });

  it('ao trocar, salva a escolha, ativa no Transloco e atualiza o lang do html', async () => {
    const service = await init();

    service.change('en');

    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('en');
    expect(TestBed.inject(TranslocoService).getActiveLang()).toBe('en');
    expect(TestBed.inject(DOCUMENT).documentElement.lang).toBe('en');
    expect(service.current()).toBe('en');
  });
});
