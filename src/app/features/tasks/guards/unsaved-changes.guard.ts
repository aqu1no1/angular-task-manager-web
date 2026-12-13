import { CanDeactivateFn } from '@angular/router';

export interface CanLeave {
  canLeave(): boolean | Promise<boolean>;
}

export const unsavedChangesGuard: CanDeactivateFn<CanLeave> = (page) => page.canLeave();
