import { Injectable, computed, inject, signal } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Jogador, chave, guardarJogador, lerJogador } from './db';

export type Jogo = 'wordle' | 'cruzadas' | 'memoria';
const SK = 'natal-sessao';
const sha = async (s: string) => {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, '0')).join('');
};

@Injectable({ providedIn: 'root' })
export class GameService {
  private router = inject(Router);
  private key = '';
  user = signal<Jogador | null>(null);

  // Ordem dos jogos: wordle → palavras cruzadas → memória → ranking
  stage = computed(() => {
    const u = this.user();
    if (!u) return null;
    return !u.wordle ? 'wordle' : !u.cruzadas ? 'palavras-cruzadas' : !u.memoria ? 'memoria' : !u.revelado ? 'amigo-secreto' : 'resultado';
  });

  constructor() {
    try {
      const s = JSON.parse(localStorage.getItem(SK) || 'null');
      if (s) { this.key = s.k; this.user.set(s.j); }
    } catch { /* sem sessão */ }
  }

  private sessao() { localStorage.setItem(SK, JSON.stringify({ k: this.key, j: this.user() })); }

  /** Devolve '' se correu bem, ou a mensagem de erro. Nome novo = cria conta. */
  async login(nome: string, passe: string): Promise<string> {
    const k = chave(nome);
    if (!k || passe.length < 3) return 'Escreve o teu nome e uma palavra-passe (mínimo 3 caracteres).';
    try {
      const hash = await sha(k + ':' + passe);
      let j = await lerJogador(k);
      if (!j) { j = { nome: nome.trim(), hash }; await guardarJogador(k, j); }
      else if (j.hash !== hash) return 'Esse nome já existe com outra palavra-passe.';
      this.key = k; this.user.set(j); this.sessao();
      return '';
    } catch { return 'Não consegui ligar à base de dados. Tenta outra vez.'; }
  }

  async guardar(jogo: Jogo, valor: number, pontos: number): Promise<boolean> {
    const u = this.user();
    if (!u) return false;
    const j: Jogador = { ...u };
    j[jogo] = { valor, pontos };
    try { await guardarJogador(this.key, j); this.user.set(j); this.sessao(); return true; } catch { return false; }
  }

  async revelar(): Promise<boolean> {
    const u = this.user();
    if (!u) return false;
    const j: Jogador = { ...u, revelado: true };
    try { await guardarJogador(this.key, j); this.user.set(j); this.sessao(); return true; } catch { return false; }
  }

  async reiniciar(): Promise<boolean> {
    const u = this.user();
    if (!u) return false;
    const j: Jogador = { nome: u.nome, hash: u.hash };
    try { await guardarJogador(this.key, j); this.user.set(j); this.sessao(); return true; } catch { return false; }
  }

  logout() { localStorage.removeItem(SK); this.user.set(null); this.router.navigateByUrl('/'); }
  ir() { this.router.navigateByUrl('/' + (this.stage() ?? '')); }
}

export const etapa = (nome: string): CanActivateFn => () => {
  const s = inject(GameService).stage();
  return s === nome ? true : inject(Router).createUrlTree(['/' + (s ?? '')]);
};
export const semSessao: CanActivateFn = () => {
  const s = inject(GameService).stage();
  return s ? inject(Router).createUrlTree(['/' + s]) : true;
};
