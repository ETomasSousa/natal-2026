import { Component, HostListener, computed, inject, signal } from '@angular/core';
import { GameService } from './game.service';
import { FimComponent } from './fim.component';
import { IconComponent } from './icon.component';
import { pontosWordle } from './score';

@Component({
  selector: 'app-wordle', standalone: true, imports: [FimComponent, IconComponent],
  template: `
  <section class="screen">
    <header class="top"><h1>Wordle</h1><span class="chip">{{ guesses().length }}/{{ max }}</span></header>
    <p class="sub">Descobre a palavra de 5 letras.</p>
    <div class="board">
      @for (r of rows; track r) {
        <div class="wrow">
          @for (c of cols; track c) { <div [class]="'tile ' + cls(r, c)">{{ letter(r, c) }}</div> }
        </div>
      }
    </div>
    <p class="msg">{{ msg() }}</p>
    @if (done()) {
      <app-fim [texto]="texto()" [estado]="estado()" (repetir)="guardar()" (seguir)="g.ir()" />
    } @else {
      <div class="kb">
        @for (row of keys; track row) {
          <div class="krow">
            @for (k of row.split(''); track k) { <button [class]="'key ' + (keyState()[k] || '')" (click)="press(k)">{{ k }}</button> }
          </div>
        }
        <div class="krow">
          <button class="key wide" (click)="press('ENTER')">Enter</button>
          <button class="key wide" (click)="press('DEL')" aria-label="Apagar"><app-icon name="del" [size]="22" /></button>
        </div>
      </div>
    }
  </section>`
})
export class WordleComponent {
  g = inject(GameService);
  readonly word = 'HOMEM';
  readonly max = 6;
  rows = [0, 1, 2, 3, 4, 5];
  cols = [0, 1, 2, 3, 4];
  keys = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
  guesses = signal<string[]>([]);
  current = signal('');
  msg = signal('');
  texto = signal('');
  estado = signal<'a-guardar' | 'ok' | 'erro'>('a-guardar');
  private valor = 0; private pontos = 0;
  done = computed(() => this.guesses().includes(this.word) || this.guesses().length >= this.max);

  score(g: string): string[] {
    const res: string[] = Array(5).fill('no');
    const rest: string[] = [];
    for (let i = 0; i < 5; i++) { if (g[i] === this.word[i]) res[i] = 'ok'; else rest.push(this.word[i]); }
    for (let i = 0; i < 5; i++) {
      if (res[i] !== 'ok') { const k = rest.indexOf(g[i]); if (k > -1) { res[i] = 'pos'; rest.splice(k, 1); } }
    }
    return res;
  }
  letter(r: number, c: number): string {
    const g = this.guesses();
    if (r < g.length) return g[r][c];
    return r === g.length ? (this.current()[c] ?? '') : '';
  }
  cls(r: number, c: number): string {
    const g = this.guesses();
    return r < g.length ? this.score(g[r])[c] : '';
  }
  keyState = computed(() => {
    const m: Record<string, string> = {};
    const rank: Record<string, number> = { no: 1, pos: 2, ok: 3 };
    for (const g of this.guesses()) {
      const s = this.score(g);
      g.split('').forEach((ch, i) => { if (!m[ch] || rank[s[i]] > rank[m[ch]]) m[ch] = s[i]; });
    }
    return m;
  });

  @HostListener('window:keydown', ['$event'])
  onKey(e: KeyboardEvent) {
    if (e.ctrlKey || e.metaKey || e.altKey || this.done()) return;
    if (e.key === 'Enter') { e.preventDefault(); this.press('ENTER'); }
    else if (e.key === 'Backspace') this.press('DEL');
    else {
      const k = e.key.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
      if (/^[A-Z]$/.test(k)) this.press(k);
    }
  }
  press(k: string) {
    if (this.done()) return;
    if (k === 'ENTER') {
      if (this.current().length < 5) { this.msg.set('Faltam letras'); return; }
      this.guesses.update(g => [...g, this.current()]);
      this.current.set(''); this.msg.set('');
      if (this.done()) this.fim();
    } else if (k === 'DEL') this.current.update(c => c.slice(0, -1));
    else if (this.current().length < 5) this.current.update(c => c + k);
  }
  private fim() {
    const n = this.guesses().length;
    const ganhou = this.guesses().includes(this.word);
    this.valor = ganhou ? n : 0;
    this.pontos = pontosWordle(ganhou ? n : null);
    this.texto.set(ganhou ? `Acertaste em ${n} tentativa${n > 1 ? 's' : ''}! +${this.pontos} pontos` : `A palavra era ${this.word}. 0 pontos`);
    this.guardar();
  }
  async guardar() {
    this.estado.set('a-guardar');
    this.estado.set(await this.g.guardar('wordle', this.valor, this.pontos) ? 'ok' : 'erro');
  }
}
