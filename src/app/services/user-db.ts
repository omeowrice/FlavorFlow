import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';


const url = "/api"

const httpOptions = {
  headers: new HttpHeaders({ 'Content-Type': 'application/json' })
}

@Injectable({
  providedIn: 'root'
})
export class UserDb {
    private isLoggedin = false;
    private user:any|null = null;
    private _role:string|null = null;

    constructor(private http: HttpClient) {
        this.restoreLogin()
    }

    async restoreLogin(){
      this.getCurrentUser()
        .subscribe({
            next:(user:any)=>{
                this.loginAs(user)
            },
            error:(error)=>{
                console.log('no user logged in')
            }
        })
    }

    isLoggedIn():boolean{
      return this.isLoggedin
    }

    get role(){
      return this._role
    }

    get userInfo(){
        return this.user
     }

     loginAs(user:any){
        this.user = user
        this.isLoggedin = true
        this._role = user.role
     }
     
     nglogout(){
        this.isLoggedin = false
        this._role = null
        this.user = null
     }
     
     hasAnyRole(roles:string[]){
        return this._role !== null && roles.includes(this._role)
     }

    getHomepage(){
        return this.http.get(url + "/home-34898212");
    }

    login(user: any) {
        return this.http.post(url + "/login-34898212", user, httpOptions);
    }

    register(user: any) {
        return this.http.post(url + "/user/register-34898212", user,httpOptions);
    }

    logout() {
         return this.http.post(url + "/logout-34898212", this.userInfo,httpOptions);
    }

    getCurrentUser(){
        return this.http.get(url + "/user-34898212")
    }


}
