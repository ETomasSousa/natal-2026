import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-fim', standalone: true,
  template: `
  <div class="fim">
    <p class="big">{{ texto() }}</p>
    @switch (estado()) {
      @case ('erro') {
        <p class="err">Não foi possível guardar a pontuação.</p>
        <button class="btn" (click)="repetir.emit()">Tentar outra vez</button>
      }
      @case ('ok') { <button class="btn" (click)="seguir.emit()">Continuar</button> }
      @default { <p>A guardar...</p> }
    }
  </div>`
})
export class FimComponent {
  texto = input.required<string>();
  estado = input('a-guardar');
  repetir = output<void>();
  seguir = output<void>();
}
