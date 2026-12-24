// URL da Firebase Realtime Database (sem barra no fim). Vazio = guarda só neste telemóvel (modo de teste).
export const DB_URL = '';

// As pessoas à mesa (cada uma tem 2 cartões). Para usar fotos: põe os ficheiros em public/fotos/ e preenche foto: 'fotos/to.jpg'
export const PESSOAS: { nome: string; foto?: string }[] = [
  { nome: 'Tio Tó' },
  { nome: 'Manuel João' },
  { nome: 'Tio Zé' },
  { nome: 'Bruno' },
  { nome: 'Jason' },
  { nome: 'Marco' },
  { nome: 'Nuno' },
  { nome: 'Tomás' }
];

// A pessoa que NÃO aparece nos cartões. Qualquer resposta que contenha PALAVRA_CHAVE é aceite ("Tio Rui", "rui"...).
export const QUEM_FALTA = 'Tio Rui';
export const PALAVRA_CHAVE = 'rui';

// Foto mostrada na revelação. Põe o ficheiro em public/fotos/nos.jpg
export const FOTO_NOSSA = 'fotos/nos.jpeg';

// Interruptor do ranking: só faz sentido com a Firebase ligada (DB_URL preenchido).
// false = o fim do jogo mostra só as pontuações da pessoa. true = mostra também a classificação de todos.
export const MOSTRAR_RANKING = false;
