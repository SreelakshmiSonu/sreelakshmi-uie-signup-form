import { Component, signal } from '@angular/core';
import { SignupForm } from './signup-form/signup-form';

@Component({
  selector: 'app-root',
  imports: [SignupForm],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('signup-form');
}
