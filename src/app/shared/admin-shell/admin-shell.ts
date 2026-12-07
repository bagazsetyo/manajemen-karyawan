import { Component, ElementRef, HostListener, inject, signal, ViewChild } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Auth } from '../../core/services/auth.service';

@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  selector: 'app-admin-shell',
  styleUrl: './admin-shell.less',
  templateUrl: './admin-shell.html',
})
export class AdminShell {
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  readonly sidebarOpen = signal(false);
  @ViewChild('profileMenu') private profileMenu?: ElementRef<HTMLDetailsElement>;

  toggleSidebar(): void {
    this.sidebarOpen.update((open) => !open);
  }

  closeSidebar(): void {
    this.sidebarOpen.set(false);
  }

  @HostListener('document:click', ['$event'])
  closeProfileMenuOnOutsideClick(event: MouseEvent): void {
    const menu = this.profileMenu?.nativeElement;

    if (menu && !menu.contains(event.target as Node)) {
      menu.open = false;
    }
  }

  @HostListener('document:keydown.escape')
  closeProfileMenuOnEscape(): void {
    const menu = this.profileMenu?.nativeElement;

    if (menu) {
      menu.open = false;
    }

    this.closeSidebar();
  }

  @HostListener('window:resize')
  closeSidebarOnDesktop(): void {
    if (window.innerWidth > 780) {
      this.closeSidebar();
    }
  }

  logout(): void {
    this.auth.logout();
    void this.router.navigateByUrl('/login');
  }
}
