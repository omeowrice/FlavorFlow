import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { UserDb } from '../services/user-db';
import { firstValueFrom } from 'rxjs';

export const chefPagesGuard: CanActivateFn = async (route, state) => {
  const auth = inject(UserDb)
  const router = inject(Router)

  const requiredRole:string[] = ["chef"]

  if(!auth.isLoggedIn){
      try{
        const user = await firstValueFrom(auth.getCurrentUser())
        auth.loginAs(user)
      }catch(error){
        return router.createUrlTree(['/access-denied-34898212'])
      }
    }
  if(!auth.hasAnyRole(requiredRole)){
        return router.createUrlTree(['/access-denied-34898212']);
  }

  if(state.root.queryParams['id'] === auth.id()){
    return true
  } else if (state.root.queryParams['id'] !== auth.id()){
    return router.createUrlTree(['/access-denied-34898212']);
  } else {
    return router.createUrlTree([state.url.split('?')[0]], {
      queryParams: { ...state.root.queryParams, id: auth.id() }
    });
  }
  
  
  
    return true;
};
