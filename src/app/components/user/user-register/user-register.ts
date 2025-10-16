import { Component, inject } from '@angular/core';
import { UserDb } from '../../../services/user-db';
import { Router, RouterLink } from '@angular/router';
import { User } from '../../../models/user';
import { FormsModule } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-user-register',
  imports: [FormsModule, RouterLink],
  templateUrl: './user-register.html',
  styleUrl: './user-register.css'
})
export class UserRegister {
    roles:string[] = ["admin","chef","manager"]

    public db = inject(UserDb)
    private router = inject(Router)
    private modalService = inject(NgbModal)
    public errorMessage:string = ''

    public newUser:User = {
      email: '',
      password: '',
      fullname: '',
      role: '',
      phone: '+61 ',
    }

    public addNewUser(Modal:any):void {
        this.db.register(this.newUser)
        .subscribe({
          next: (response) => {
            console.log(response)
            this.openNotificationDialog(Modal)
          },
          error: (error)=>{
            this.errorMessage = error.error.message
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
        this.router.navigate(['login-34898212'])
      })       
    }





}
