import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { BottomNavigationComponent } from '../shared/components/bottom-navigation.component';
import { AuthStore } from '../core/store/auth.store';
import { UserStore } from '../core/store/user.store';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, BottomNavigationComponent],
  template: `
    <header class="app-header glass-panel">
      <div class="header-container">
        <div class="app-logo" (click)="navigateHome()">
          <span class="material-icons-outlined brand-icon">directions_car</span>
          <span class="brand-name">CoRide</span>
        </div>
        
        <div class="header-actions">
          <!-- Light/Dark toggle button -->
          <button class="icon-btn" (click)="toggleTheme()" [title]="userStore.darkMode() ? 'Switch to Light Mode' : 'Switch to Dark Mode'">
            <span class="material-icons-outlined">
              {{ userStore.darkMode() ? 'light_mode' : 'dark_mode' }}
            </span>
          </button>
          
          <!-- User avatar initials link to profile -->
          <div class="user-avatar" *ngIf="authStore.currentUser() as user" (click)="navigateProfile()" [style.background-color]="getAvatarColor(user.name)">
            {{ getInitials(user.name) }}
          </div>
        </div>
      </div>
    </header>
    
    <main class="main-content">
      <router-outlet></router-outlet>
    </main>
    
    <app-bottom-navigation *ngIf="showBottomNav()"></app-bottom-navigation>
  `,
  styles: [`
    :host {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      width: 100%;
      max-width: 500px;
      margin: 0 auto;
      position: relative;
      background-color: hsl(var(--bg-primary));
      box-shadow: var(--shadow-lg);
      border-left: 1px solid hsl(var(--border-light));
      border-right: 1px solid hsl(var(--border-light));
      transition: background-color 0.3s ease, border-color 0.3s ease;
    }

    .app-header {
      position: sticky;
      top: 0;
      z-index: 100;
      height: 60px;
      display: flex;
      align-items: center;
      padding: 0 16px;
      border-radius: 0 0 var(--border-radius-md) var(--border-radius-md) !important;
      border-top: none !important;
      border-left: none !important;
      border-right: none !important;
      box-shadow: var(--shadow-sm);
    }

    .header-container {
      display: flex;
      justify-content: space-between;
      align-items: center;
      width: 100%;
    }

    .app-logo {
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      user-select: none;
      
      .brand-icon {
        color: var(--color-primary);
        font-size: 26px;
        transition: var(--transition-spring);
      }
      
      .brand-name {
        font-family: var(--font-primary);
        font-weight: 850;
        font-size: 1.25rem;
        letter-spacing: -0.6px;
        background: linear-gradient(135deg, var(--color-primary), var(--color-secondary));
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
      }

      &:active .brand-icon {
        transform: scale(0.9) rotate(-10deg);
      }
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .icon-btn {
      background: none;
      border: none;
      cursor: pointer;
      color: hsl(var(--text-secondary));
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 8px;
      border-radius: 50%;
      transition: var(--transition-smooth);
      
      span {
        font-size: 22px;
      }
      
      &:hover {
        background-color: hsl(var(--bg-tertiary));
        color: hsl(var(--text-primary));
      }
      
      &:active {
        transform: scale(0.95);
      }
    }

    .user-avatar {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #ffffff;
      font-weight: 750;
      font-size: 0.75rem;
      font-family: var(--font-primary);
      border: 1.5px solid var(--color-primary);
      cursor: pointer;
      user-select: none;
      box-shadow: var(--shadow-sm);
      transition: var(--transition-smooth);
      
      &:active {
        transform: scale(0.9);
      }
    }

    .main-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      position: relative;
    }
  `]
})
export class MainLayoutComponent {
  authStore = inject(AuthStore);
  userStore = inject(UserStore);
  private router = inject(Router);

  showBottomNav = signal(true);

  constructor() {
    this.updateNavigationVisibility(this.router.url);
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      this.updateNavigationVisibility(event.urlAfterRedirects);
    });
  }

  private updateNavigationVisibility(url: string) {
    const cleanUrl = url.split('?')[0];
    const isSubPage = cleanUrl.startsWith('/ride/') || cleanUrl.startsWith('/booking/');
    this.showBottomNav.set(!isSubPage);
  }

  navigateHome() {
    this.router.navigate(['/']);
  }

  navigateProfile() {
    this.router.navigate(['/profile']);
  }

  toggleTheme() {
    this.userStore.toggleDarkMode();
  }

  getInitials(name: string): string {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  }

  getAvatarColor(name: string): string {
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    const h = Math.abs(hash) % 360;
    return `hsl(${h}, 65%, 45%)`;
  }
}
