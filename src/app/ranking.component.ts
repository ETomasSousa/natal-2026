import { Component, OnInit, inject, signal } from '@angular/core';
import { GameService } from './game.service';
import { IconComponent } from './icon.component';
import { chave, lerTodos } from './db';

interface Linha { nome: string; w: string; c: string; m: string; total: number; eu: boolean; }

@Component({
  selector: 'app-ranking', standalone: true, imports: [IconComponent],
  template: `
  @if (erro()) { <p class="err">Não consegui carregar a classificação.</p> }
  <ol class="rank">
    @for (l of linhas(); track l.nome; let i = $index) {
      <li [class.eu]="l.eu">
        <span class="lug">@if (i === 0) { <app-icon name="trophy" [size]="28" /> } @else { {{ i + 1 }} }</span>
        <div class="info"><b>{{ l.nome }}</b><small>Wordle {{ l.w }} · Cruzadas {{ l.c }} · Memória {{ l.m }}</small></div>
        <span class="total">{{ l.total }}</span>
      </li>
    }
  </ol>
  <button class="link" (click)="carregar()">Atualizar</button>`
})
export class RankingComponent implements OnInit {
  private g = inject(GameService);
  linhas = signal<Linha[]>([]);
  erro = signal(false);
  ngOnInit() { this.carregar(); }
  async carregar() {
    try {
      const eu = chave(this.g.user()?.nome ?? '');
      const p = (r?: { pontos: number }) => (r ? String(r.pontos) : '-');
      const l = Object.values(await lerTodos()).map(j => ({
        nome: j.nome, w: p(j.wordle), c: p(j.cruzadas), m: p(j.memoria), eu: chave(j.nome) === eu,
        total: (j.wordle?.pontos ?? 0) + (j.cruzadas?.pontos ?? 0) + (j.memoria?.pontos ?? 0)
      }));
      this.linhas.set(l.sort((a, b) => b.total - a.total));
      this.erro.set(false);
    } catch { this.erro.set(true); }
  }
}
