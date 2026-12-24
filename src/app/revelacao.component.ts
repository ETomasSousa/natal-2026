import { Component, OnDestroy, inject, signal } from '@angular/core';
import { GameService } from './game.service';
import { IconComponent } from './icon.component';
import { FOTO_NOSSA, QUEM_FALTA } from './config';

@Component({
  selector: 'app-revelacao', standalone: true, imports: [IconComponent],
  template: `
  <section class="screen center rev">
    <p class="grande">E o amigo secreto era...</p>
    @if (passo() >= 1) { <h1 class="hero ap">O {{ quem }}</h1> }
    @if (passo() >= 2) {
      <div class="foto ap">
        @if (!semFoto()) { <img [src]="foto" alt="Foto nossa" (error)="semFoto.set(true)"> }
        @else { <div class="semfoto"><app-icon name="person" [size]="56" /><p>Põe a foto em public/fotos/nos.jpg</p></div> }
      </div>
    }
    @if (passo() >= 3) {
      <div class="ap">
        @if (erro()) { <p class="err">Não foi possível guardar. Tenta outra vez.</p> }
        <button class="btn" (click)="seguir()">Continuar</button>
      </div>
    }
  </section>`
})
export class RevelacaoComponent implements OnDestroy {
  private g = inject(GameService);
  quem = QUEM_FALTA;
  foto = FOTO_NOSSA;
  passo = signal(0);
  semFoto = signal(false);
  erro = signal(false);
  private ts = [2200, 4400, 6600].map((t, i) => setTimeout(() => this.passo.set(i + 1), t));
  async seguir() {
    this.erro.set(false);
    if (await this.g.revelar()) this.g.ir(); else this.erro.set(true);
  }
  ngOnDestroy() { this.ts.forEach(clearTimeout); }
}
