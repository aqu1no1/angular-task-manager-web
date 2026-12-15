import { Provider, signal } from '@angular/core';

import { Viewport } from '@core/viewport/viewport';

export function provideViewport(size: 'phone' | 'tablet' | 'desktop'): Provider {
  return {
    provide: Viewport,
    useValue: { phone: signal(size === 'phone'), desktop: signal(size === 'desktop') },
  };
}
