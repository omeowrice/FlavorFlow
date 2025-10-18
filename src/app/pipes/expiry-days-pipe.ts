import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'expiryDays'
})
export class ExpiryDaysPipe implements PipeTransform {

 transform(
    expirationDate: string,
    mode:"value" | "date" | "color" = "value",
  ): any {
    if  (!expirationDate) return '';

    const now = new Date().getTime()
    const expiryDate = new Date(expirationDate).getTime()
    if (isNaN(expiryDate)){
      return expirationDate
    }

    let returnString = ''
    let isDateType = false
    let warningColor = ''

    const timediff = expiryDate - now
    const daysDiff = Math.floor(timediff/(1000*60*60*24));

    if(daysDiff < 0){
      returnString = `EXPIRED ${daysDiff * -1} DAYS AGO`
      warningColor = "red"
    } else if (daysDiff <= 3){
      warningColor = "yellow"
      if(daysDiff === 0){
        returnString =  'EXPIRES TODAY'
      } else if (daysDiff === 1){
        returnString = 'EXPIRES TOMORROW'
      } else {
        returnString = `EXPIRES IN ${daysDiff} DAYS`
      }
    } else {
      returnString = expirationDate
      isDateType=true
    }

    if (mode === "value"){
      return returnString
    } else if(mode === "date"){
      return isDateType
    } else if(mode === "color"){
      return warningColor
    }

  }

}
