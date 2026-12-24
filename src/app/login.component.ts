import { Component, inject, signal } from '@angular/core';
import { GameService } from './game.service';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-login', standalone: true, imports: [IconComponent],
  template: `
  <section class="screen center">
    <app-icon name="tree" [size]="110" />
    <h1 class="hero">Feliz Natal!</h1>
    <p class="sub">Três desafios e um ranking. Escreve o teu nome e uma palavra-passe para começar.</p>
    <form (submit)="$event.preventDefault(); entrar()">
      <input [value]="nome()" (input)="nome.set($any($event.target).value)" placeholder="O teu nome" autocomplete="username" maxlength="24">
      <input [value]="passe()" (input)="passe.set($any($event.target).value)" type="password" placeholder="Palavra-passe" autocomplete="current-password">
      <button class="btn" type="submit" [disabled]="a()">{{ a() ? 'A entrar...' : 'Entrar' }}</button>
    </form>
    <p class="err">{{ erro() }}</p>
    <p class="mute">Se o nome ainda não existir, a conta é criada.</p>
  </section>`
})
export class LoginComponent {
  private g = inject(GameService);
  nome = signal(''); passe = signal(''); erro = signal(''); a = signal(false);
  async entrar() {
    this.a.set(true);
    const e = await this.g.login(this.nome(), this.passe());
    this.a.set(false);
    if (e) this.erro.set(e); else this.g.ir();
  }
}
