import { Routes } from '@angular/router';
import { etapa, semSessao } from './game.service';
import { LoginComponent } from './login.component';
import { WordleComponent } from './wordle.component';
import { CrosswordComponent } from './crossword.component';
import { MemoryComponent } from './memory.component';
import { RevelacaoComponent } from './revelacao.component';
import { ResultadoComponent } from './resultado.component';

export const routes: Routes = [
  { path: '', component: LoginComponent, canActivate: [semSessao] },
  { path: 'wordle', component: WordleComponent, canActivate: [etapa('wordle')] },
  { path: 'palavras-cruzadas', component: CrosswordComponent, canActivate: [etapa('palavras-cruzadas')] },
  { path: 'memoria', component: MemoryComponent, canActivate: [etapa('memoria')] },
  { path: 'amigo-secreto', component: RevelacaoComponent, canActivate: [etapa('amigo-secreto')] },
  { path: 'resultado', component: ResultadoComponent, canActivate: [etapa('resultado')] },
  { path: '**', redirectTo: '' }
];
