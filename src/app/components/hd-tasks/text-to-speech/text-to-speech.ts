import { Component, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { io , Socket } from 'socket.io-client'

@Component({
  selector: 'app-text-to-speech',
  imports: [FormsModule],
  templateUrl: './text-to-speech.html',
  styleUrl: './text-to-speech.css'
})
export class TextToSpeech {
     audioErrorMessage = ""
     private audio:any|null = null
     public volume = 1;
     audioPlaying = false
     audioLoading = signal<boolean>(false)

    public recipe = input<any|null>(null)
    private socket:Socket;
    isConnected: boolean = false

    constructor(){
      this.socket = io('http://localhost:8080')
    }

    ngOnInit(){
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
        this.audioLoading.set(false)
        
        if(data.error){
          this.audioErrorMessage = "Error Generating Audio"
          return
        } 

        try {
          if(!data.audio){
            this.audioErrorMessage = "No Audio Data Received"
            return
          }

          const blob = new Blob([data.audio], {type:'audio/mpeg'})
          const audioURL = URL.createObjectURL(blob)
          this.audio = new Audio(audioURL)
          this.audio.volume = this.volume
          
          this.audio.play()
          this.audioPlaying = true
          this.audio.addEventListener('ended',()=>{
            this.audioPlaying = false
          })
        }catch(error){
          console.log("Client side audio handling error: ", error)
          this.audioErrorMessage = "Something went wrong playing the audio"
        }
      })

      this.socket.on('connect-error',(error:any)=>{
        console.log("Socket Connection Error: ", error)
        this.audioErrorMessage = "Failed to connect to the audio server"
        this.audioLoading.set(false)
      })
    }

    playAudio(){
      if(!this.isConnected){
        this.audioErrorMessage = "Failed to connect to the server"
      }
      if(!this.audio){
        this.audioLoading.set(true)
        this.audioPlaying = true
        const capsulated = {
            text: this.recipe().instructions.join(" ")
          }
        this.socket.emit('requestAudio', capsulated)
      } else {
        this.audioLoading.set(false)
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
}
