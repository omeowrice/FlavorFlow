import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { UserDb } from '../../services/user-db';
import { interval, Subscription } from 'rxjs';

@Component({
  selector: 'app-homepage',
  imports: [RouterLink],
  templateUrl: './homepage.html',
  styleUrl: './homepage.css'
})
export class Homepage {
    totalItems:number|null = null
    totalRecipes: number|null = null
    totalUsers:number|null = null

    public auth = inject(UserDb)
    currentUser = this.auth.userInfo()
    private refresh!:Subscription;

    ngOnInit(){
      this.loadStatistics()
      this.refresh = interval(10000).subscribe(()=>{
        this.loadStatistics()
      })
    }

    ngOnDestroy(){
      if (this.refresh){
        this.refresh.unsubscribe()
      }
    }

    loadStatistics(){
      this.auth.getHomepage()
      .subscribe({
        next:(response:any)=>{
          this.totalItems = response.i_total,
          this.totalRecipes = response.r_total
          this.totalUsers = response.u_total
        }
      })
    }




}
