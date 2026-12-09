import { Component, input } from '@angular/core';

@Component({
  selector: 'app-skeleton',
  templateUrl: './skeleton.html',
})
export class Skeleton {
  public readonly lines = input(3);
  public readonly variant = input<'lines' | 'card'>('lines');

  protected lineList(): number[] {
    return Array.from({ length: this.lines() }, (_, index) =>
      index === this.lines() - 1 ? 60 : 100 - index * 8,
    );
  }
}
