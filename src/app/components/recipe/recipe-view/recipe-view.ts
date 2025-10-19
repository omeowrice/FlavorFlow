import { Component, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { RecipeDb } from '../../../services/recipe-db';
import { UserDb } from '../../../services/user-db';
import { AiIntegration } from '../../hd-tasks/ai-integration/ai-integration';
import { Translation } from '../../hd-tasks/translation/translation';
import { TextToSpeech } from '../../hd-tasks/text-to-speech/text-to-speech';

@Component({
  selector: 'app-recipe-view',
  imports: [FormsModule, RouterLink, AiIntegration,Translation,TextToSpeech],
  templateUrl: './recipe-view.html',
  styleUrl: './recipe-view.css'
})
export class RecipeView {
    
    recipeId = signal<string|null>(null)

    public auth = inject(UserDb)
    private service = inject(RecipeDb)
    private currentRoute = inject(ActivatedRoute)
    
    public new_serving = signal<number|null>(null)
    public new_ingredients = signal<string[]>([])

    
    public recipeToView:any|null = null

    ngOnInit(){
      this.currentRoute.params.subscribe(params => {
        const id = params['id']
        if(id){
          this.loadRecipe(id)
          this.recipeId.set(id)
        }
      })
    }

    loadRecipe(recipeId:string){
      this.service.getRecipeById(recipeId)
      .subscribe({
        next: (data:any) => {
          const recipeObj = data.recipe
          this.recipeToView = {
            recipeId:recipeObj.recipeId,
            userId:recipeObj.userId,
            chef: recipeObj.chef,
            title: recipeObj.title,
            mealType: recipeObj.mealType ,
            cuisineType: recipeObj.cuisineType ,
            prepTime: recipeObj.prepTime,
            difficulty: recipeObj.difficulty ,
            servings: recipeObj.servings,
            ingredients: recipeObj.ingredients,
            instructions: recipeObj.instructions,
            createdDate: recipeObj.createdDate
          };

        }
      })
    }

    onServingChange(new_serving:number){
      this.new_serving.set(new_serving)
      if(new_serving && new_serving > 0){
        const new_ingredients:string[] = this.ingredientMultiplier(this.recipeToView.servings,new_serving,this.recipeToView.ingredients)
        console.log(new_ingredients)
        this.new_ingredients.set(new_ingredients)
        return
      } else {
        this.resetScaling()
      }
     
    }

    ingredientMultiplier(old_serving:number,new_serving:number,old_ingredients:string[]){
        let multiplier = new_serving / old_serving
        
        let new_ingredients = old_ingredients.map((ing => {
            let divided = ing.split(' ')
            const quantity = Number(divided[0]) 
            const newQuantity = Number.isInteger(quantity * multiplier) ? (quantity * multiplier).toString() : (quantity * multiplier).toFixed(2)
            
            divided[0] = newQuantity
            ing = divided.join(' ')
            return ing
        }))

        return new_ingredients
    }

    resetScaling(){
      this.new_serving.set(null)
    }



    




}
