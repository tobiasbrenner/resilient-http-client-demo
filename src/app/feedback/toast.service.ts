import { Injectable, signal } from '@angular/core';

export type ToastType = 'success' | 'info' | 'warning' | 'error';

export interface Toast {
  id: number;
  type: ToastType;
  titleKey: string;
  messageKey: string;
  params: Record<string, string | number>;
  topic?: string;
  retryAt?: number | null;
}

const DURATION_MS: Record<ToastType, number> = {
  success: 5000,
  info: 6000,
  warning: 6000,
  error: 9000,
};

@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 1;
  private readonly toastList = signal<Toast[]>([]);

  public readonly toasts = this.toastList.asReadonly();

  public show(toast: Omit<Toast, 'id' | 'params'> & { params?: Toast['params'] }): void {
    const id = this.nextId++;

    this.toastList.update((toasts) => [...toasts, { params: {}, ...toast, id }].slice(-5));
    setTimeout(() => this.dismiss(id), DURATION_MS[toast.type]);
  }

  public dismiss(id: number): void {
    this.toastList.update((toasts) => toasts.filter((toast) => toast.id !== id));
  }
}
