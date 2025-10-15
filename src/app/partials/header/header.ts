import { Component, inject, computed, Signal } from '@angular/core';
import { UserDb } from '../../services/user-db';
import { RouterLink, Router} from '@angular/router';

@Component({
  selector: 'app-header',
  imports: [RouterLink],
  templateUrl: './header.html',
  styleUrl: './header.css'
})
export class Header {
  public service = inject(UserDb)
  private router = inject(Router)

  logout(){
      this.service.logout()
      this.service.nglogout()
      alert("Logged Out Successfully")
    this.router.navigate(["login-34898212"])
      
  }


}
