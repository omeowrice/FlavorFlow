import { Component, inject } from '@angular/core';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { Recipe } from '../../../models/recipe';
import { RecipeDb } from '../../../services/recipe-db';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { UserDb } from '../../../services/user-db';

@Component({
  selector: 'app-recipe-edit',
  imports: [FormsModule,CommonModule,RouterLink],
  templateUrl: './recipe-edit.html',
  styleUrl: './recipe-edit.css'
})
export class RecipeEdit {
  mealTypeOptions:string[] = ["Breakfast","Lunch","Snack","Dinner"]
  cuisineTypeOptions:string[] =  ["Italian", "Asian", "Mexican", "American", "French", "Indian", "Mediterranean", "Other"]
  difficultyOptions:string[] = ["Easy", "Medium", "Hard"]
  unitOptions: string[] = ["pieces","kg","g","liters","ml","cups", "tbsp", "tsp", "dozen"]

  errorMessage:string = ''
  disableRemoveIngredient:boolean = true

  public auth = inject(UserDb)
  private service = inject(RecipeDb)
  private router = inject(Router)
  private currentRoute = inject(ActivatedRoute)
    private modalService = inject(NgbModal)


  public editing:Recipe = {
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

  public ingredients:any[] = []

  private originalRecipe : any | null = null
  recipeId :string|null = null

  ngOnInit(): void {
    this.currentRoute.params.subscribe(params => {
      const id = params['id'];
      if(id){
        this.recipeId = id
        this.loadRecipe(id)
      } 
    })
}

loadRecipe(recipeId:string){
  this.service.getRecipeById(recipeId)
  .subscribe({
    next: (response: any) => {
      const recipeObj = response.recipe
      this.originalRecipe = recipeObj;
      this.editing = {
        title: recipeObj.title ,
        mealType: recipeObj.mealType,
        cuisineType: recipeObj.cuisineType ,
        prepTime: recipeObj.prepTime,
        difficulty: recipeObj.difficulty ,
        servings: recipeObj.servings,
        quantity: [],
        unit: [],
        ingredientName: [],
        instructions: recipeObj.instructions.join('\n')
      };

      recipeObj.ingredients.forEach((element:string) => {
        let ingObj = {quantity:0, unit:'', ingredientName:''}
        const divided = element.split(' ')
        ingObj.quantity = Number(divided[0])
        ingObj.unit =divided[1],
        ingObj.ingredientName = divided.slice(2).join(' ')
        this.ingredients.push(ingObj)
      });

      this.disableRemoveIngredient = this.ingredients.length === 1

    },
    error: (error)=>{
      this.errorMessage = error.message
    }
  })    
}


updateRecipe(Modal:any):void {
  this.formatIngredients()
  console.log(this.editing)
  this.service.editRecipe(this.originalRecipe.recipeId,this.editing)
  .subscribe({
    next:(response)=>{
      this.openNotificationDialog(Modal)
    },
    error:(error)=>{
      this.errorMessage = error.error.message
    }
  })
}

formatIngredients(){
      this.editing.quantity = this.ingredients.map(i => i.quantity)
      this.editing.unit = this.ingredients.map(i => i.unit)
      this.editing.ingredientName = this.ingredients.map(i => i.ingredientName)
    }

removeIngredientRow(row:number){
    this.ingredients.splice(row,1)
    this.disableRemoveIngredient = this.ingredients.length === 1 ? true : false
}

newIngredientRow(){
  this.ingredients.push({ quantity:0, unit:'', ingredientName:''})
  this.disableRemoveIngredient = this.ingredients.length === 1 ? true : false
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
