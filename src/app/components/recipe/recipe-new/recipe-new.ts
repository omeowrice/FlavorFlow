import { Component, inject } from '@angular/core';
import { Recipe } from '../../../models/recipe';
import { Router, RouterLink } from '@angular/router';
import { RecipeDb } from '../../../services/recipe-db';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { UserDb } from '../../../services/user-db';

@Component({
  selector: 'app-recipe-new',
  imports: [FormsModule,CommonModule,RouterLink],
  templateUrl: './recipe-new.html',
  styleUrl: './recipe-new.css'
})
export class RecipeNew {
  mealTypeOptions:string[] = ["Breakfast","Lunch","Snack","Dinner"]
    cuisineTypeOptions:string[] =  ["Italian", "Asian", "Mexican", "American", "French", "Indian", "Mediterranean", "Other"]
    difficultyOptions:string[] = ["Easy", "Medium", "Hard"]
    unitOptions: string[] = ["pieces","kg","g","liters","ml","cups", "tbsp", "tsp", "dozen"]

    errorMessage:string = ''
    disableRemoveIngredient:boolean = true

    public recipe:Recipe = {
        title:'',
        mealType:'',
        cuisineType:'',
        prepTime:0,
        difficulty:'',
        servings:0,
        quantity:[],
        unit:[],
        ingredientName:[],
        instructions:[]
    }

    public ingredients:any[] = [
      { quantity:0, unit:'', ingredientName:''}
    ]

    public auth = inject(UserDb)
    private service = inject(RecipeDb)
    private router = inject(Router)
      private modalService = inject(NgbModal)


    removeIngredientRow(row:number){
        this.ingredients.splice(row,1)
        this.disableRemoveIngredient = this.ingredients.length === 1 ? true : false
    }

    newIngredientRow(){
      this.ingredients.push({ quantity:0, unit:'', ingredientName:''})
      this.disableRemoveIngredient = this.ingredients.length === 1 ? true : false
    }

    formatIngredients(){
      this.recipe.quantity = this.ingredients.map(i => i.quantity)
      this.recipe.unit = this.ingredients.map(i => i.unit)
      this.recipe.ingredientName = this.ingredients.map(i => i.ingredientName)
    }

    addRecipe(Modal:any){
        this.formatIngredients()
        this.service.createRecipe(this.recipe)
        .subscribe({
          next:(response:any) => {
            this.openNotificationDialog(Modal)
          },
          error: (error) => {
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
        this.router.navigate(['recipes-34898212'], {queryParams:{id:this.auth.id()}})
      })       
    }

}
