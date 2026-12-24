import { Component, computed, inject, signal } from '@angular/core';
import { GameService } from './game.service';
import { RankingComponent } from './ranking.component';
import { MOSTRAR_RANKING } from './config';

@Component({
  selector: 'app-resultado', standalone: true, imports: [RankingComponent],
  template: `
  <section class="screen center">
    <h1 class="hero nomeuser">{{ g.user()?.nome }}</h1>
    <div class="linhas">
      @for (l of linhas(); track l.t) {
        <div class="linha"><span>{{ l.t }}</span><i></i><b>{{ l.p }} pontos</b></div>
      }
    </div>
    @if (!confirmar()) {
      <button class="btn sec" (click)="confirmar.set(true)">Jogar tudo outra vez</button>
    } @else {
      <div class="conf">
        <p>Isto apaga as tuas pontuações e recomeça no Wordle. Tens a certeza?</p>
        @if (erro()) { <p class="err">Não foi possível reiniciar. Tenta outra vez.</p> }
        <div class="duo">
          <button class="btn sec" (click)="confirmar.set(false)">Não</button>
          <button class="btn" (click)="recomecar()">Sim, recomeçar</button>
        </div>
      </div>
    }
    @if (ranking) {
      <h2 class="rt">Classificação</h2>
      <app-ranking />
    }
  </section>`
})
export class ResultadoComponent {
  g = inject(GameService);
  ranking = MOSTRAR_RANKING;
  confirmar = signal(false);
  erro = signal(false);
  linhas = computed(() => {
    const u = this.g.user();
    return [
      { t: 'Wordle', p: u?.wordle?.pontos ?? 0 },
      { t: 'Palavras Cruzadas', p: u?.cruzadas?.pontos ?? 0 },
      { t: 'Jogo da Memória', p: u?.memoria?.pontos ?? 0 }
    ];
  });
  async recomecar() {
    this.erro.set(false);
    if (await this.g.reiniciar()) this.g.ir(); else this.erro.set(true);
  }
}
