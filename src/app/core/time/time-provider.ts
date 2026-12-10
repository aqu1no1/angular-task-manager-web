import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class TimeProvider {
  now(): Date {
    return new Date();
  }
}
