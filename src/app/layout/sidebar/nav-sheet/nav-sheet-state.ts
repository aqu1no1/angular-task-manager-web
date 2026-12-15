import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class NavSheetState {
  readonly open = signal(false);
}
