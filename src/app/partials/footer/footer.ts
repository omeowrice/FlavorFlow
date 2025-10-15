import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UserDb } from '../../services/user-db';

@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  templateUrl: './footer.html',
  styleUrl: './footer.css'
})
export class Footer {
  public auth = inject(UserDb)
}
