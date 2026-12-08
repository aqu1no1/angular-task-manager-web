import { Injectable, signal } from '@angular/core';

export type ToastTone = 'success' | 'error';

export interface ToastAction {
  label: string;
  run: () => void;
}

export interface ToastOptions {
  message: string;
  description?: string;
  tone?: ToastTone;
  action?: ToastAction;
  duration?: number;
}

export interface Toast {
  id: number;
  message: string;
  description?: string;
  tone: ToastTone;
  action?: ToastAction;
}

export const TOAST_DURATION = 5000;
export const ERROR_TOAST_DURATION = 8000;
export const MAX_TOASTS = 3;

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly list = signal<Toast[]>([]);
  private readonly timers = new Map<number, ReturnType<typeof setTimeout>>();
  private nextId = 1;

  readonly toasts = this.list.asReadonly();

  show(options: ToastOptions): number {
    const tone = options.tone ?? 'success';
    const toast: Toast = {
      id: this.nextId++,
      message: options.message,
      description: options.description,
      tone,
      action: options.action,
    };

    const overflow = this.list().slice(0, Math.max(0, this.list().length - MAX_TOASTS + 1));
    overflow.forEach((old) => this.dismiss(old.id));
    this.list.update((toasts) => [...toasts, toast]);

    const duration = options.duration ?? (tone === 'error' ? ERROR_TOAST_DURATION : TOAST_DURATION);
    if (duration > 0) {
      this.timers.set(
        toast.id,
        setTimeout(() => this.dismiss(toast.id), duration),
      );
    }
    return toast.id;
  }

  success(message: string, action?: ToastAction): number {
    return this.show({ message, action });
  }

  error(message: string, description?: string): number {
    return this.show({ message, description, tone: 'error' });
  }

  runAction(id: number): void {
    const toast = this.list().find((item) => item.id === id);
    this.dismiss(id);
    toast?.action?.run();
  }

  dismiss(id: number): void {
    clearTimeout(this.timers.get(id));
    this.timers.delete(id);
    this.list.update((toasts) => toasts.filter((toast) => toast.id !== id));
  }
}
