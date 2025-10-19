import { Component, effect, inject, input } from '@angular/core';
import { RecipeDb } from '../../../services/recipe-db';
import { UserDb } from '../../../services/user-db';

@Component({
  selector: 'app-ai-integration',
  imports: [],
  templateUrl: './ai-integration.html',
  styleUrl: './ai-integration.css'
})
export class AiIntegration {
  nutritionErrorMessage = ''
  isLoading = false
  nutritionalInfo = ""

  public recipe = input<any|null>(null)
  public auth = inject(UserDb)
  private service = inject(RecipeDb)

  constructor(){
    effect(()=>{
      const loadedRecipe = this.recipe()
      if(loadedRecipe !== null){
        this.generateNutritionalInformation()
      }
    })
  }

  generateNutritionalInformation(){
      this.isLoading = true
      this.service.aiIntegration(this.recipe())
      .subscribe({
        next:(data:any) => {
          this.nutritionalInfo = data
          this.isLoading = false
        },
        error: (error) =>{
          this.isLoading = false
          console.log("Nutrition analysis error: ",error)
          this.nutritionErrorMessage = error.error?.message || 'Unable to analyze nutrition at the moment. Please try again later.'
        }
      })
    }


}
