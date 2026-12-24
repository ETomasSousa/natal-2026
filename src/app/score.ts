// Pontuação máxima de cada jogo: 100. Ajusta as fórmulas aqui.
// Wordle: 100 à 1ª tentativa, -15 por cada tentativa extra. Se não acertar a palavra: 0 pontos.
export const pontosWordle = (tentativas: number | null) =>
  tentativas === null ? 0 : Math.max(0, 100 - (tentativas - 1) * 15);

// Memória: -2 pontos por virada, mas só conta depois de todos os cartões terem sido vistos.
export const pontosMemoria = (viradas: number) => Math.max(0, 100 - viradas * 2);

// Palavras cruzadas: -10 pontos a cada 15 segundos.
export const pontosCruzadas = (segundos: number) => Math.max(0, 100 - Math.floor(segundos / 15) * 10);

export const PENALIZACAO_ERRO_MEMORIA = 3;   // viradas extra por resposta errada

export const fmtTempo = (s: number) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
