import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-language-switcher',
    standalone: true,
    imports: [CommonModule, MatButtonModule, MatMenuModule, MatIconModule],
    template: `
    <button mat-button [matMenuTriggerFor]="menu">
      <mat-icon>language</mat-icon>
      {{ translate.currentLang | uppercase }}
    </button>
    <mat-menu #menu="matMenu">
      <button mat-menu-item (click)="switchLang('en')">
        <span>English</span>
      </button>
      <button mat-menu-item (click)="switchLang('es')">
        <span>Español</span>
      </button>
    </mat-menu>
  `,
    styles: [`
    button {
      text-transform: uppercase;
    }
  `]
})
export class LanguageSwitcherComponent {
    constructor(public translate: TranslateService) { }

    switchLang(lang: string) {
        this.translate.use(lang);
        localStorage.setItem('language', lang);
    }
}
