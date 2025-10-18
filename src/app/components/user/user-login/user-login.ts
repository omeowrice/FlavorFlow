import { Component, inject, Inject } from '@angular/core';
import { UserDb } from '../../../services/user-db';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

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
    private modalService = inject(NgbModal)

    public loginUser = {
      email:'',
      password:''
    }

    public errorMessage: string = '';

    public clickLoginButton(Modal:any):void  {
      this.errorMessage = ''; // Clear any previous error messages
      
      this.db.login(this.loginUser)
      .subscribe({
        next:(response:any)=>{
          // Store user data and navigate to home
          this.db.loginAs(response.user)
          this.openNotificationDialog(Modal)

        },
        error:(error)=>{
          if (error.status === 400) {
            this.errorMessage = error.error.message ;
          } else if (error.status === 404) {
            this.errorMessage = error.error.message;
          } else if(error.status === 409){
            this.router.navigate([`home-34898212`],{queryParams:{id:this.db.id()}})
          } else{
            this.errorMessage = 'An error occurred. Please try again later.';
          }
          console.error('Login error:', error.error.message);
        }
      })
    }

    openNotificationDialog(content:any){
      const modalRef = this.modalService.open(content, {
        ariaLabelledBy: 'modal-basic-title',
        backdrop:'static',
        keyboard:false
      })

      modalRef.result.then(
        () => {
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || `/home-34898212?id=${this.db.id()}`
        this.router.navigateByUrl(returnUrl)
      })       
    }



}
