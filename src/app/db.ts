import { DB_URL } from './config';

export interface Resultado { valor: number; pontos: number; }
export interface Jogador { nome: string; hash: string; wordle?: Resultado; cruzadas?: Resultado; memoria?: Resultado; revelado?: boolean; }

const LS = 'natal-db';
const base = DB_URL.replace(/\/$/, '');
const local = (): Record<string, Jogador> => { try { return JSON.parse(localStorage.getItem(LS) || '{}'); } catch { return {}; } };

export const chave = (n: string) =>
  n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

export async function lerJogador(k: string): Promise<Jogador | null> {
  if (!base) return local()[k] ?? null;
  const r = await fetch(`${base}/jogadores/${k}.json`);
  if (!r.ok) throw new Error('db');
  return await r.json();
}

export async function guardarJogador(k: string, j: Jogador): Promise<void> {
  if (!base) { const d = local(); d[k] = j; localStorage.setItem(LS, JSON.stringify(d)); return; }
  const r = await fetch(`${base}/jogadores/${k}.json`, { method: 'PUT', body: JSON.stringify(j) });
  if (!r.ok) throw new Error('db');
}

export async function lerTodos(): Promise<Record<string, Jogador>> {
  if (!base) return local();
  const r = await fetch(`${base}/jogadores.json`);
  if (!r.ok) throw new Error('db');
  return (await r.json()) ?? {};
}
