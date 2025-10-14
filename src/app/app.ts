import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from './partials/header/header';
import { Footer } from './partials/footer/footer';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet,Header, Footer],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('assignment-3');
}
