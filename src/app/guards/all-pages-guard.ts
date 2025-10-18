import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { UserDb } from '../services/user-db';

export const allPagesGuard: CanActivateFn = async (route, state) => {
  const auth = inject(UserDb)
  const router = inject(Router)

  const requiredRole:string[] = ["admin","manager","chef"]

  
  if(!auth.isLoggedIn()){
      return router.createUrlTree(['/access-denied-34898212'])
  }
  if(!auth.hasAnyRole(requiredRole)){
        return router.createUrlTree(['/access-denied-34898212']);
  }
  
  if(state.root.queryParams['id']){
    return true
  } else {
    return router.createUrlTree([state.url.split('?')[0]], {
      queryParams: { ...state.root.queryParams, id: auth.id() }
    });
  }

};
