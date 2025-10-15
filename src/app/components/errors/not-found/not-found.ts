import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UserDb } from '../../../services/user-db';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  templateUrl: './not-found.html',
  styleUrl: './not-found.css'
})
export class NotFound {
      public auth = inject(UserDb)
}
