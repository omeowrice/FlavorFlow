import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'lowStock'
})
export class LowStockPipe implements PipeTransform {

  transform( quantity: number, result:"trueFalse" | "string" = "string"): any {

    if(!quantity) return '' 

    let isLowStock:boolean = false
    let string = ''

  
    if (quantity <= 2){
        string = "Low Stock!"
        isLowStock = true
      }
    
      if(result === "trueFalse"){
        return isLowStock
      }else if(result === "string"){
        return string
      }

  }

}
