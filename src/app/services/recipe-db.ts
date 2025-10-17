import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaderResponse, HttpHeaders, HttpParams } from '@angular/common/http';

const url = "/api/recipes/34898212"

const httpOptions = {
  headers: new HttpHeaders({ 'Content-Type': 'application/json' })
}

@Injectable({
  providedIn: 'root'
})

export class RecipeDb {
    constructor(private http: HttpClient) { }

    getRecipes() {
        return this.http.get(url);
    }

    getRecipeById(recipeId:string){
      return this.http.get(url + `/${recipeId}`)
    }

    getRecipeWithFilters(filters:any){
        let params = new HttpParams()

        Object.entries(filters).forEach(([key, value]: [string, any]) => {
          if (value && value !== "" && value !== undefined && value !== null) {
            params = params.set(key, value.toString());
          }
        })

        return this.http.get(url, { params })
    }

    createRecipe(recipe: any) {
        return this.http.post(url + "/new", recipe, httpOptions);
    }

    viewRecipe(id:string){
        return this.http.get(url + "/view" + id)
    }

    deleteRecipe(id:string){
      return this.http.delete(url + "/delete/" + id)
    }

    editRecipe(id:string,recipe:any){
      return this.http.put(url + "/edit/" + id, recipe, httpOptions)
    }

    aiIntegration(recipeInfo:any){
      return this.http.post(url + "/nutrition-analysis", recipeInfo, httpOptions)
    }

    translation(targetLanguageAndText:any){
      return this.http.post(url + "/translate", targetLanguageAndText, httpOptions)
    }
}
