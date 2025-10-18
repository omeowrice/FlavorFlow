import { Component, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { RecipeDb } from '../../../services/recipe-db';
import { CommonModule } from '@angular/common';
import { io , Socket } from 'socket.io-client'
import { UserDb } from '../../../services/user-db';

@Component({
  selector: 'app-recipe-view',
  imports: [FormsModule, RouterLink],
  templateUrl: './recipe-view.html',
  styleUrl: './recipe-view.css'
})
export class RecipeView {
    audioErrorMessage = ""
    nutritionErrorMessage =''
    translationErrorMessage =''
     recipeId:string|null = null
     isLoading = false
     nutritionalInfo = ""
     language = ""
     translationLoading = false
     translated = ''

     private audio:any|null = null
     public volume = 1;
     audioPlaying = false

    public auth = inject(UserDb)
    private socket:Socket;
    private service = inject(RecipeDb)
    private currentRoute = inject(ActivatedRoute)
    
    public new_serving = signal<number|null>(null)
    public new_ingredients = signal<string[]>([])
    isConnected: boolean = false

    constructor(){
      this.socket = io('http://localhost:8080')
    }

    public recipeToView = {
        recipeId:'',
        userId:'',
        chef:'',
        title:'',
        mealType:'',
        cuisineType:'',
        prepTime:0,
        difficulty:'',
        servings:0,
        ingredients:[],
        instructions:[],
        createdDate:''
    }

    ngOnInit(){
      this.currentRoute.params.subscribe(params => {
        const id = params['id']
        if(id){
          this.recipeId = id
          this.loadRecipe(id)
        }
      })

      this.listen2Events()
    }

    ngOnDestroy(){
      if(this.socket){
        this.socket.disconnect()
      }

      if(this.audio){
        this.audio.pause()
        this.audio.src = ""
        this.audio.load()
      }
    }

    listen2Events(){
      //socket connection
      this.socket.on('connect', () =>{
        console.log('Connected to server')
        this.isConnected = true
      })

      //socket disconnection
      this.socket.on('disconnect', () => {
        console.log('disconnected from server'),
        this.isConnected = false
      })

      this.socket.on('audioFile',(data:any)=>{
        if(data.error){
          this.audioErrorMessage = "Error Generating Audio"
          return
        } 
        try {
          const blob = new Blob([data.audio], {type:'audio/mpeg'})
          const audioURL = URL.createObjectURL(blob)
          this.audio = new Audio(audioURL)
          this.audio.volume = this.volume
          
          this.playAudio()
        }catch(error){
          console.log("Client side audio handling error: ", error)
          this.audioErrorMessage = "Something went wrong playing the audio"
        }
      })

      this.socket.on('connect-error',(error:any)=>{
        console.log("Socket Connection Error: ", error)
        this.audioErrorMessage = "Failed to connect to the audio server"
      })
    }

    playAudio(){
      if(!this.audio){
        this.audioPlaying = true
        const capsulated = {
            text: this.recipeToView.instructions.join(" ")
          }
        this.socket.emit('requestAudio', capsulated)
      } else {
        this.audio.play()
        this.audioPlaying = true
        this.audio.addEventListener('ended',()=>{
            this.audioPlaying = false
          })

      }
    }

    pauseAudio(){
      if(!this.audio) return
      if(this.audioPlaying){
        this.audioPlaying = false
        this.audio.pause()
      }
    }

    stopAudio(){
      if(!this.audio)return
      this.audio.pause()
      this.audio.currentTime = 0
      this.audioPlaying = false
    }

    setVolume(value:number){
      this.volume = value
      if (this.audio){
        this.audio.volume = value
      }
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
          this.generateNutritionalInformation()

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

    generateNutritionalInformation(){
      this.isLoading = true
      this.service.aiIntegration(this.recipeToView)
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

    translate(){
        //send language code and the string to translate
        const recipe = this.recipeToView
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
        
        this.translationLoading = true
        this.service.translation(serviceInput)
        .subscribe({
          next:(data:any)=>{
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
