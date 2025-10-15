import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UserDb } from '../../../services/user-db';

@Component({
  selector: 'app-access-denied',
  imports: [RouterLink],
  templateUrl: './access-denied.html',
  styleUrl: './access-denied.css'
})
export class AccessDenied {
    public auth = inject(UserDb)


    
}
