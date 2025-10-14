export interface Recipe { 
    title: string,
    mealType:string,
    cuisineType:string,
    prepTime:number,
    difficulty:string,
    servings:number,
    quantity:number[],
    unit: string[],
    ingredientName: string[],
    instructions: string[]
}