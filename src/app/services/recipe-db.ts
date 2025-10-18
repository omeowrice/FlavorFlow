import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpHeaderResponse, HttpHeaders, HttpParams } from '@angular/common/http';
import { UserDb } from './user-db';

const url = `/api/recipes/34898212`

const httpOptions = {
  headers: new HttpHeaders({ 'Content-Type': 'application/json' })
}

@Injectable({
  providedIn: 'root'
})

export class RecipeDb {
    constructor(private http: HttpClient) { }

    public auth = inject(UserDb)

    getRecipes() {
        return this.http.get(url + `?id=${this.auth.id()}`);
    }

    getRecipeById(recipeId:string){
      return this.http.get(url + `/${recipeId}?id=${this.auth.id()}`)
    }

    getRecipeWithFilters(filters:any){
        let params = new HttpParams()

        Object.entries(filters).forEach(([key, value]: [string, any]) => {
          if (value && value !== `` && value !== undefined && value !== null) {
            params = params.set(key, value.toString());
          }
        })
        params = params.set('id',this.auth.id())
        

        return this.http.get(url, { params })
    }

    createRecipe(recipe: any) {
        return this.http.post(url + `/new?id=${this.auth.id()}`, recipe, httpOptions);
    }

    viewRecipe(id:string){
        return this.http.get(url + `/view?id=${this.auth.id()}` + id)
    }

    deleteRecipe(id:string){
      return this.http.delete(url + `/delete/` + id + `?id=${this.auth.id()}`)
    }

    editRecipe(id:string,recipe:any){
      return this.http.put(url + `/edit/` + id + `?id=${this.auth.id()}`, recipe, httpOptions)
    }

    aiIntegration(recipeInfo:any){
      return this.http.post(url + `/nutrition-analysis?id=${this.auth.id()}`, recipeInfo, httpOptions)
    }

    translation(targetLanguageAndText:any){
      return this.http.post(url + `/translate?id=${this.auth.id()}`, targetLanguageAndText, httpOptions)
    }
}
