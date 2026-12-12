import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Calculadora3dComponent } from './calculadora3d/calculadora3d';


@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Calculadora3dComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly title = signal('calculadora-3d');
}