import { DOCUMENT, DestroyRef, Injectable, Signal, computed, inject, signal } from '@angular/core';

export const TABLET_MIN_WIDTH = 640;
export const DESKTOP_MIN_WIDTH = 1024;

@Injectable({ providedIn: 'root' })
export class Viewport {
  private readonly view = inject(DOCUMENT).defaultView;
  private readonly destroyRef = inject(DestroyRef);
  private readonly fromTablet = this.matches(`(min-width: ${TABLET_MIN_WIDTH}px)`);

  readonly desktop = this.matches(`(min-width: ${DESKTOP_MIN_WIDTH}px)`);
  readonly phone = computed(() => !this.fromTablet());

  private matches(media: string): Signal<boolean> {
    const query = this.view?.matchMedia?.(media);
    if (!query) return signal(true);

    const matches = signal(query.matches);
    const update = () => matches.set(query.matches);
    query.addEventListener('change', update);
    this.destroyRef.onDestroy(() => query.removeEventListener('change', update));
    return matches;
  }
}
