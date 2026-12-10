import { AfterViewInit, Directive, ElementRef, OnDestroy, inject } from '@angular/core';

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

export function focusableIn(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (element) => !element.hasAttribute('inert') && !element.closest('[inert]'),
  );
}

@Directive({
  selector: '[appFocusTrap]',
  host: {
    tabindex: '-1',
    '(keydown.tab)': 'cycle($event, false)',
    '(keydown.shift.tab)': 'cycle($event, true)',
  },
})
export class FocusTrap implements AfterViewInit, OnDestroy {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly previous = this.host.nativeElement.ownerDocument
    .activeElement as HTMLElement | null;

  ngAfterViewInit(): void {
    const container = this.host.nativeElement;
    const preferred = container.querySelector<HTMLElement>('[data-autofocus]');
    (preferred ?? focusableIn(container)[0] ?? container).focus();
  }

  ngOnDestroy(): void {
    if (this.previous?.isConnected) this.previous.focus();
  }

  protected cycle(event: Event, backwards: boolean): void {
    const items = focusableIn(this.host.nativeElement);
    if (items.length === 0) {
      event.preventDefault();
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const active = this.host.nativeElement.ownerDocument.activeElement;

    if (backwards && (active === first || active === this.host.nativeElement)) {
      event.preventDefault();
      last.focus();
    } else if (!backwards && active === last) {
      event.preventDefault();
      first.focus();
    }
  }
}
