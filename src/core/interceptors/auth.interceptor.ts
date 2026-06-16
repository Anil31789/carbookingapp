import { inject, PLATFORM_ID, Injector } from '@angular/core';
import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { isPlatformBrowser, isPlatformServer } from '@angular/common';
import { Router } from '@angular/router';
import { AuthStore } from '../store/auth.store';
import { catchError, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const platformId = inject(PLATFORM_ID);
  const router = inject(Router);
  const injector = inject(Injector);
  
  let apiReq = req;
  
  // Resolve SSR relative API request issues
  if (isPlatformServer(platformId) && req.url.startsWith('/api')) {
    apiReq = req.clone({
      url: `http://localhost:5000${req.url}`
    });
  }
  
  // Extract token from localStorage directly to prevent DI circular dependencies
  if (isPlatformBrowser(platformId)) {
    const token = localStorage.getItem('jwt_token');
    if (token) {
      apiReq = apiReq.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
    }
  }
  
  return next(apiReq).pipe(
    catchError((error: any) => {
      if (error instanceof HttpErrorResponse) {
        if (error.status === 401 || error.status === 403) {
          // Skip logging out if we are checking auth state or trying to refresh
          if (!req.url.includes('/api/auth/refresh') && !req.url.includes('/api/auth/me')) {
            if (isPlatformBrowser(platformId)) {
              try {
                const authStore = injector.get(AuthStore);
                authStore.logout();
              } catch (e) {
                localStorage.removeItem('jwt_token');
                localStorage.removeItem('refresh_token');
              }
              router.navigate(['/welcome']);
            }
          }
        }
      }
      return throwError(() => error);
    })
  );
};
