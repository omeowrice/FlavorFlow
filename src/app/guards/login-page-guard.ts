import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { UserDb } from '../services/user-db';
import { firstValueFrom } from 'rxjs';

export const loginPageGuard: CanActivateFn = async (route, state) => {
  const auth = inject(UserDb)
  const router = inject(Router)

  try{    
    const user = await firstValueFrom(auth.getCurrentUser());
    if (user) {
      console.log("iser found in guard")
      auth.loginAs(user);
      return router.createUrlTree(['/home-34898212'], { queryParams: { id:auth.id()}});  // redirect if still logged in
    }
  }catch(error){
    return true
  }

  return true

};
