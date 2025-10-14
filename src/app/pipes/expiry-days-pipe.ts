import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'expiryDays'
})
export class ExpiryDaysPipe implements PipeTransform {

  transform(value: unknown, ...args: unknown[]): unknown {
    return null;
  }

}
