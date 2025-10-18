 import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { RecipeDb } from '../../../services/recipe-db';
import { UserDb } from '../../../services/user-db';
import { NgbModal } from "@ng-bootstrap/ng-bootstrap"
import { FormsModule } from '@angular/forms';
import { CommonModule, DatePipe } from '@angular/common';

@Component({
  selector: 'app-recipe-list',
  imports: [FormsModule,DatePipe, CommonModule, RouterLink],
  templateUrl: './recipe-list.html',
  styleUrl: './recipe-list.css'
})
export class RecipeList {
    public recipes = signal<any[]>([])
    cuisineOptions:string[] = ['Italian',"Asian","Mexican","American","French","Indian","Mediterranean","Other"]
    difficultyOptions:string[] = ["Easy","Medium","Hard"]

    public filters = signal({ 
      search:'',
      min_prepTime : 0,
      max_prepTime: 0,
      filt_cuisineType : "",
      filt_difficulty : '',
      filt_chef:'',
      sorting:''
    })

    public auth = inject(UserDb)
    private recipe_service = inject(RecipeDb)
    private router = inject(Router)
    private modalService = inject(NgbModal)

    currentUser = this.auth.userInfo()
    
    ngOnInit(){
      this.loadRecipes()
    }

    loadRecipes(){
      this.recipe_service.getRecipes()
      .subscribe({
        next: (data:any) => {
          this.recipes.set(data)
        },
        error: (error) => {
          console.log(error)
        }
      })
    }

    onSearchBarChange(attribute:string,value:any){
      this.filters.set({
        ...this.filters(),
        [attribute]:value
      })
      this.recipe_service.getRecipeWithFilters(this.filters())
      .subscribe({
        next:(data:any) => {
          this.recipes.set(data)
        },
        error: (error) => {
          console.log(error)
          
        }
      })
    }
    
    clearFilter(){  
      this.filters.set({ 
      search:'',
      min_prepTime : 0,
      max_prepTime: 0,
      filt_cuisineType : "",
      filt_difficulty : '',
      filt_chef:'',
      sorting:''
    })
    this.loadRecipes()
  }

  deleteRecipe(recipeId:string,notifModal:any){
        this.recipe_service.deleteRecipe(recipeId)
        .subscribe({
          next:(response: any) => {
            this.openNotificationDialog(notifModal)
            this.loadRecipes()
          },
          error: (error) => {
            console.log(error)
          }
        })
    }

    editRecipe(recipeId:string){
      this.router.navigate(['recipes/edit-34898212',recipeId], {queryParams:{id:this.auth.id()}})
    }

    viewRecipe(recipeId:string){
      this.router.navigate(['recipes/view-34898212', recipeId] , {queryParams:{id:this.auth.id()}})
    }

    openConfirmationDialog(content: any, recipeId:string, notifModal:any) {
    const modalRef = this.modalService.open(content, {
      ariaLabelledBy: 'modal-basic-title'
    });

    modalRef.result.then((result) => {
      if (result === 'yes') {
        this.deleteRecipe(recipeId, notifModal)
        this.loadRecipes()
      } else {
        return
      }
    }).catch((error) => {
      console.log('Delete Confirmation dismissed:', error);
    });
  }

  openNotificationDialog(content:any){
      const modalRef = this.modalService.open(content, {
        ariaLabelledBy: 'modal-basic-title',
        backdrop:'static',
        keyboard:false
      })

      modalRef.result.then(
        () => {
        return
      })       
    }

}
