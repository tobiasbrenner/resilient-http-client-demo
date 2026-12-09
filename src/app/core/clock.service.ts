import { Injectable, signal } from '@angular/core';

export const formatRemaining = (milliseconds: number): string => {
  const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return minutes > 0 ? `${minutes}:${String(seconds).padStart(2, '0')} min` : `${seconds} s`;
};

@Injectable({ providedIn: 'root' })
export class ClockService {
  public readonly now = signal(Date.now());

  constructor() {
    setInterval(() => this.now.set(Date.now()), 250);
  }

  public remaining(timestamp: number | null): string {
    return timestamp === null ? '' : formatRemaining(timestamp - this.now());
  }
}
