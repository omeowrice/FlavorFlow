import { Component, inject, Inject } from '@angular/core';
import { UserDb } from '../../../services/user-db';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-user-login',
  imports: [FormsModule],
  templateUrl: './user-login.html',
  styleUrl: './user-login.css'
})
export class UserLogin {
    public db = inject(UserDb)
    private router = inject(Router)
    private route = inject(ActivatedRoute)

    public loginUser = {
      email:'',
      password:''
    }

    public errorMessage: string = '';

    public clickLoginButton():void  {
      this.errorMessage = ''; // Clear any previous error messages
      
      this.db.login(this.loginUser)
      .subscribe({
        next:(response:any)=>{
          alert("user successfully logged in")
          // Store user data and navigate to home
          this.db.loginAs(response.user)
          console.log("after log in, check isLoggedIn", this.db.userInfo)
          console.log("isloggedin", this.db.isLoggedIn())
          const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/home-34898212'
          this.router.navigateByUrl(returnUrl)
        },
        error:(error)=>{
          if (error.status === 400) {
            this.errorMessage = error.error.message ;
          } else if (error.status === 401) {
            this.errorMessage = error.error.message;
          } else {
            this.errorMessage = 'An error occurred. Please try again later.';
          }
          console.error('Login error:', error);
        }
      })
    }


}
