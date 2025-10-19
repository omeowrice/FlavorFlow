import { Component, effect, inject, input } from '@angular/core';
import { RecipeDb } from '../../../services/recipe-db';
import { UserDb } from '../../../services/user-db';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-translation',
  imports: [FormsModule],
  templateUrl: './translation.html',
  styleUrl: './translation.css'
})
export class Translation {
      
      translationErrorMessage =''
      language = ""
      translationLoading = false
      translated = ''

      public recipe = input<any|null>(null)
      public auth = inject(UserDb)
      private service = inject(RecipeDb)

    translate(){
        this.translationLoading = true
        //send language code and the string to translate
        const recipe = this.recipe()
        const toBeTranslate = 
        `Title: ${recipe.title}
        Chef : ${recipe.chef}
        Meal Type: ${recipe.mealType}
        Cuisine Type: ${recipe.cuisineType}
        Prep TIme: ${ recipe.prepTime} minutes
        Difficulty: ${recipe.difficulty}
        Servings : ${recipe.servings}
        Ingredients : ${recipe.ingredients}
        Instructions : ${recipe.instructions}
        `
        const serviceInput = {
          text:toBeTranslate,
          targetLanguageCode: this.language
        }
        
        this.service.translation(serviceInput)
        .subscribe({
          next:(data:any)=>{
            this.translationErrorMessage = ""
            this.translated = data
            this.translationLoading = false
          },
          error:(error)=>{
            this.translationLoading = false
            console.log(error)
            this.translationErrorMessage = error.error?.message || "Failed to translate recipe. Please try again later."
          }
        })
    }

}
