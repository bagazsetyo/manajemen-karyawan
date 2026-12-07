import { Injectable, signal } from '@angular/core';
import { DEMO_ACCOUNT } from '../data/demo-account';

const SESSION_KEY = 'manajemen-karyawan-demo-session';

function initialSession(): boolean {
  return sessionStorage.getItem(SESSION_KEY) === 'true';
}

@Injectable({ providedIn: 'root' })
export class Auth {
  private readonly session = signal(initialSession());
  readonly authenticated = this.session.asReadonly();

  login(username: string, password: string): boolean {
    const valid = username.trim() === DEMO_ACCOUNT.username && password === DEMO_ACCOUNT.password;
    if (valid) {
      sessionStorage.setItem(SESSION_KEY, 'true');
      this.session.set(true);
    }
    return valid;
  }

  logout(): void {
    sessionStorage.removeItem(SESSION_KEY);
    this.session.set(false);
  }
}
