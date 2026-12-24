import { Component, input } from '@angular/core';

@Component({
  selector: 'app-icon', standalone: true,
  styles: [':host{display:inline-flex;line-height:0}'],
  template: `
  <svg viewBox="0 0 64 64" [attr.width]="size()" [attr.height]="size()" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
    @switch (name()) {
      @case ('tree') {
        <path d="M32 8L43 24H37L49 39H41L55 55H9L23 39H15L27 24H21Z" fill="#2e8b57" stroke="none"/>
        <rect x="28" y="55" width="8" height="7" fill="#8b5a2b" stroke="none"/>
        <polygon points="32,0 34.2,5.6 40,6 35.6,9.8 37,15.5 32,12.4 27,15.5 28.4,9.8 24,6 29.8,5.6" fill="#f4b942" stroke="none"/>
        <circle cx="26" cy="46" r="2.6" fill="#d7263d" stroke="none"/><circle cx="38" cy="32" r="2.6" fill="#d7263d" stroke="none"/>
        <circle cx="30" cy="31" r="2" fill="#f4b942" stroke="none"/><circle cx="40" cy="48" r="2" fill="#f4b942" stroke="none"/>
      }
      @case ('gift') {
        <rect x="10" y="28" width="44" height="28" fill="#d7263d" stroke="none"/>
        <rect x="6" y="18" width="52" height="11" fill="#b01c30" stroke="none"/>
        <rect x="28" y="18" width="8" height="38" fill="#f4b942" stroke="none"/>
        <path d="M32 18C22 4 10 12 20 18Z M32 18C42 4 54 12 44 18Z" fill="#f4b942" stroke="none"/>
      }
      @case ('flake') {
        <path d="M32 6V58M9.5 19L54.5 45M9.5 45L54.5 19"/>
        <path d="M26 10L32 16L38 10M26 54L32 48L38 54" stroke-width="3"/>
      }
      @case ('person') {
        <circle cx="32" cy="22" r="11" fill="currentColor" stroke="none"/>
        <path d="M10 60C10 40 54 40 54 60Z" fill="currentColor" stroke="none"/>
      }
      @case ('back') { <path d="M40 12L20 32L40 52"/> }
      @case ('del') { <path d="M24 14H56V50H24L8 32Z M33 25L47 39M47 25L33 39"/> }
      @case ('trophy') {
        <path d="M18 8H46V26C46 36 40 42 32 42C24 42 18 36 18 26Z" fill="#f4b942" stroke="#f4b942"/>
        <path d="M18 14H8C8 26 12 30 20 32M46 14H56C56 26 52 30 44 32M32 42V52M20 56H44" stroke="#f4b942"/>
      }
      @case ('clock') { <circle cx="32" cy="32" r="24"/><path d="M32 18V32L42 38"/> }
    }
  </svg>`
})
export class IconComponent {
  name = input.required<string>();
  size = input(24);
}
