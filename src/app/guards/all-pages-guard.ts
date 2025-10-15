import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { UserDb } from '../services/user-db';

export const allPagesGuard: CanActivateFn = async (route, state) => {
  const auth = inject(UserDb)
  const router = inject(Router)

  const requiredRole:string[] = ["admin","manager","chef"]

  try {
    if (!auth.isLoggedIn()) {
      const user = await firstValueFrom(auth.getCurrentUser());
      auth.loginAs(user);
    }
  } catch {
    // session doesn't exist on backend
    return router.createUrlTree(['/access-denied-34898212'])
  }

  // user now restored or was already logged in
  if (!auth.hasAnyRole(requiredRole)) {
    return router.createUrlTree(['/access-denied-34898212']);
  }

  return true;
};
