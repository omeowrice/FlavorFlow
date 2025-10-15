import { Component, inject } from '@angular/core';
import { UserDb } from '../../../services/user-db';
import { Router, RouterLink } from '@angular/router';
import { User } from '../../../models/user';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-user-register',
  imports: [FormsModule, RouterLink],
  templateUrl: './user-register.html',
  styleUrl: './user-register.css'
})
export class UserRegister {
    roles:string[] = ["admin","chef","manager"]

    private db = inject(UserDb)
    private router = inject(Router)
    public errorMessage:string = ''

    public newUser:User = {
      email: '',
      password: '',
      fullname: '',
      role: '',
      phone: '+61 ',
    }

    public addNewUser():void {
        this.db.register(this.newUser)
        .subscribe({
          next: (response) => {
            console.log(response)
            alert("User Added Successfully")
            this.router.navigate(["login-34898212"])
          },
          error: (error)=>{
            this.errorMessage = error.error.message
          }
        })
    }




}
