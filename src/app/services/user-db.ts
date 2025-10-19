import { HttpClient, HttpHeaders } from '@angular/common/http';
import { computed, Injectable, signal } from '@angular/core';


const url = `/api`

const httpOptions = {
  headers: new HttpHeaders({ 'Content-Type': 'application/json' })
}

@Injectable({
  providedIn: 'root'
})
export class UserDb {
    private _isLoggedin = signal<boolean>(false);
    private _user = signal<any|null>(null);
    private _role =  computed(() => this._user()?.role ?? "");
    private _id = signal<string>("")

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
                console.log('No User Logged In')
            }
        })
    }

    //GETTERS
    get isLoggedIn(){
      return this._isLoggedin()
    }

    get role(){
      return this._role
    }

    get userInfo(){
        return this._user
     }

     get id(){
      return this._id
     }


     loginAs(user:any){
        this._user.set(user)
        this._id.set(user.userId)
        this._isLoggedin.set(true)
     }
     
     nglogout(){
        this._isLoggedin.set(false)
        this._user.set(null)
        this._id.set("")
     }
     
     hasAnyRole(roles:string[]){
        return this._role !== null && roles.includes(this._role())
     }

    getHomepage(){
        return this.http.get(url + `/home-34898212?id=${this._id()}`);
    }

    login(user: any) {
        return this.http.post(url + `/login-34898212?id=${this._id()}`, user, httpOptions);
    }

    register(user: any) {
        return this.http.post(url + `/user/register-34898212`, user,httpOptions);
    }

    logout() {
         return this.http.post(url + `/logout-34898212?id=${this._id()}`,httpOptions);
    }

    getCurrentUser(){
        return this.http.get(url + `/user-34898212`)
    }


}
