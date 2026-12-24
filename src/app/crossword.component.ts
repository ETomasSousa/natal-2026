import { Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { GameService } from './game.service';
import { FimComponent } from './fim.component';
import { IconComponent } from './icon.component';
import { fmtTempo, pontosCruzadas } from './score';

// H1 = FUNDÃO, H2 = VIAJADO, H3 = AMIGO, V1 = UNIDA (cruza H1 no U, H2 no I e H3 no A)
const SOL = ['FUNDAO ', ' N     ', 'VIAJADO', ' D     ', ' AMIGO '];
const LABELS: Record<string, string> = { '0,0': 'H1', '2,0': 'H2', '4,1': 'H3', '0,1': 'V1' };
const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();

@Component({
  selector: 'app-crossword', standalone: true, imports: [FimComponent, IconComponent],
  template: `
  <section class="screen">
    <header class="top"><h1>Palavras cruzadas</h1><span class="chip"><app-icon name="clock" [size]="16" /> {{ tempo() }}</span></header>
    <div class="cwwrap">
      <div class="cw">
        @for (row of sol; track $index; let r = $index) {
          <div class="cwrow">
            @for (ch of row.split(''); track $index; let c = $index) {
              @if (ch !== ' ') {
                <div class="cell"><small>{{ lab(r, c) }}</small>
                  <input maxlength="1" [class]="state(r, c)" [value]="vals()[r][c]" [disabled]="fim()" (input)="set(r, c, $event)" autocapitalize="characters"></div>
              } @else { <div class="cell empty"></div> }
            }
          </div>
        }
      </div>
    </div>
    <ul class="clues">
      <li><b>H1</b> Vila da Beira Baixa, famosa pelas cerejas (6)</li>
      <li><b>H2</b> Que já correu mundo (7)</li>
      <li><b>H3</b> Companheiro (5)</li>
      <li><b>V1</b> Diz-se da família que está sempre junta (5)</li>
    </ul>
    @if (fim()) {
      <app-fim [texto]="texto()" [estado]="estado()" (repetir)="guardar()" (seguir)="g.ir()" />
    } @else {
      <button class="btn" (click)="verificar()">Verificar</button>
    }
  </section>`
})
export class CrosswordComponent implements OnDestroy {
  g = inject(GameService);
  sol = SOL;
  vals = signal<string[][]>(SOL.map(r => r.split('').map(() => '')));
  checked = signal(false);
  segundos = signal(0);
  fim = signal(false);
  texto = signal('');
  estado = signal<'a-guardar' | 'ok' | 'erro'>('a-guardar');
  tempo = computed(() => fmtTempo(this.segundos()));
  private inicio = Date.now();
  private t = setInterval(() => this.segundos.set(Math.floor((Date.now() - this.inicio) / 1000)), 500);
  private pontos = 0;
  ganhou = computed(() => this.vals().every((row, r) => row.every((v, c) => SOL[r][c] === ' ' || v === SOL[r][c])));

  lab(r: number, c: number) { return LABELS[r + ',' + c] ?? ''; }
  state(r: number, c: number) {
    if (!this.checked()) return '';
    return this.vals()[r][c] === SOL[r][c] ? 'ok' : 'bad';
  }
  set(r: number, c: number, ev: Event) {
    const el = ev.target as HTMLInputElement;
    const v = norm(el.value).slice(-1);
    el.value = v;
    this.vals.update(a => a.map((row, i) => i === r ? row.map((x, j) => j === c ? v : x) : row));
    this.checked.set(false);
  }
  verificar() {
    this.checked.set(true);
    if (!this.ganhou()) return;
    clearInterval(this.t);
    const s = Math.floor((Date.now() - this.inicio) / 1000);
    this.segundos.set(s);
    this.pontos = pontosCruzadas(s);
    this.texto.set(`Completaste em ${fmtTempo(s)}! +${this.pontos} pontos`);
    this.fim.set(true);
    this.guardar();
  }
  async guardar() {
    this.estado.set('a-guardar');
    this.estado.set(await this.g.guardar('cruzadas', this.segundos(), this.pontos) ? 'ok' : 'erro');
  }
  ngOnDestroy() { clearInterval(this.t); }
}
