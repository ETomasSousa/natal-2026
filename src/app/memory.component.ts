import { Component, computed, inject, signal } from '@angular/core';
import { GameService } from './game.service';
import { FimComponent } from './fim.component';
import { IconComponent } from './icon.component';
import { PALAVRA_CHAVE, PESSOAS, QUEM_FALTA } from './config';
import { PENALIZACAO_ERRO_MEMORIA, pontosMemoria } from './score';

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/\s+/g, ' ');
const baralhar = <T>(a: T[]) => {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
};

@Component({
  selector: 'app-memory', standalone: true, imports: [FimComponent, IconComponent],
  template: `
  <section class="screen">
    <header class="top"><h1>Quem falta aqui?</h1><span class="chip">{{ chip() }}</span></header>
    <p class="sub">Vira dois cartões de cada vez: se forem da mesma pessoa, desaparecem. Quando não sobrar nenhum, diz quem é que falta.</p>
    <div class="mesa" [style.grid-template-rows]="'repeat(' + metade + ', minmax(38px, 1fr))'">
      <div class="tampo"><app-icon name="gift" [size]="30" /><span>Mesa de Natal</span><app-icon name="gift" [size]="30" /></div>
      @for (p of cartas; track $index; let i = $index) {
        <button [class]="'mc' + (eliminada(i) ? ' gone' : aberta(i) ? ' open' : '')" [disabled]="fim() || eliminada(i)" (click)="virar(i)"
          [style.grid-column]="i < metade ? 1 : 3" [style.grid-row]="(i % metade) + 1" [attr.aria-label]="aberta(i) ? p.nome : 'Cartão virado para baixo'">
          @if (aberta(i)) {
            @if (p.foto) { <img [src]="p.foto" [alt]="p.nome"> } @else { <app-icon name="person" [size]="22" /> }
            <span>{{ p.nome }}</span>
          } @else { <app-icon name="flake" [size]="22" /> }
        </button>
      }
    </div>
    <p class="msg">{{ msg() }}</p>
    @if (fim()) {
      <app-fim [texto]="texto()" [estado]="estado()" (repetir)="guardar()" (seguir)="g.ir()" />
    } @else {
      <div class="row">
        <input [value]="resp()" (input)="resp.set($any($event.target).value)" (keyup.enter)="responder()"
          [disabled]="!completo()" [placeholder]="completo() ? 'A resposta é...' : 'Elimina todos os cartões primeiro'">
        <button class="btn" (click)="responder()" [disabled]="!completo()">Responder</button>
      </div>
    }
  </section>`
})
export class MemoryComponent {
  g = inject(GameService);
  cartas = baralhar(PESSOAS.flatMap(p => [p, p]));
  metade = Math.ceil(this.cartas.length / 2);
  abertas = signal<number[]>([]);
  eliminadas = signal<Set<number>>(new Set());
  vistas = signal<Set<number>>(new Set());
  conta = signal(0);   // viradas que contam para os pontos: só depois de todos os cartões terem sido vistos
  resp = signal('');
  msg = signal('');
  texto = signal('');
  fim = signal(false);
  estado = signal<'a-guardar' | 'ok' | 'erro'>('a-guardar');
  private pontos = 0;
  completo = computed(() => this.eliminadas().size === this.cartas.length);
  chip = computed(() => this.vistas().size < this.cartas.length
    ? `${this.vistas().size}/${this.cartas.length} vistos` : `${this.conta()} viradas`);

  aberta(i: number) { return this.abertas().includes(i); }
  eliminada(i: number) { return this.eliminadas().has(i); }

  virar(i: number) {
    const a = this.abertas();
    if (this.fim() || a.length === 2 || a.includes(i) || this.eliminadas().has(i)) return;
    if (this.vistas().size === this.cartas.length) this.conta.update(v => v + 1);
    this.vistas.update(s => new Set(s).add(i));
    const n = [...a, i];
    this.abertas.set(n);
    if (n.length === 2) {
      const [x, y] = n;
      if (this.cartas[x].nome === this.cartas[y].nome) {
        setTimeout(() => { this.eliminadas.update(s => new Set(s).add(x).add(y)); this.abertas.set([]); }, 700);
      } else setTimeout(() => this.abertas.set([]), 900);
    }
  }
  responder() {
    if (!this.completo() || this.fim() || !this.resp().trim()) return;
    if (!norm(this.resp()).includes(PALAVRA_CHAVE)) {
      this.conta.update(v => v + PENALIZACAO_ERRO_MEMORIA);
      this.msg.set(`Não é essa pessoa. +${PENALIZACAO_ERRO_MEMORIA} viradas de penalização.`);
      return;
    }
    this.msg.set('');
    this.pontos = pontosMemoria(this.conta());
    this.texto.set(`Certo, faltava ${QUEM_FALTA}! ${this.conta()} viradas a contar, +${this.pontos} pontos`);
    this.fim.set(true);
    this.guardar();
  }
  async guardar() {
    this.estado.set('a-guardar');
    this.estado.set(await this.g.guardar('memoria', this.conta(), this.pontos) ? 'ok' : 'erro');
  }
}
