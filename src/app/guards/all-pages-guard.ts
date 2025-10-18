import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { UserDb } from '../services/user-db';
import { firstValueFrom } from 'rxjs';

export const allPagesGuard: CanActivateFn = async (route, state) => {
  const auth = inject(UserDb)
  const router = inject(Router)

  const requiredRole:string[] = ["admin","manager","chef"]

  //check if logged in
  if(!auth.isLoggedIn){
    try{
      const user = await firstValueFrom(auth.getCurrentUser())
      auth.loginAs(user)
    }catch(error){
      return router.createUrlTree(['/access-denied-34898212'])
    }
  }
  //if logged in, check role
  if(!auth.hasAnyRole(requiredRole)){
    return router.createUrlTree(['/access-denied-34898212']);
  }
  
  let currentId = state.root.queryParams['id']
  if(!currentId){
      return router.createUrlTree([state.url.split('?')[0]], {
      queryParams: { ...state.root.queryParams, id: auth.id() }
    });
  } 

  if(currentId === auth.id()){
    return true
  } else{
      return router.createUrlTree(['/access-denied-34898212']);
  }
    

};
