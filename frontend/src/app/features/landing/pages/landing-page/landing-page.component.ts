import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { LanguageSwitcherComponent } from '../../../../shared/components/language-switcher/language-switcher.component';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-landing-page',
  standalone: true,
  imports: [CommonModule, MatButtonModule, RouterModule, TranslateModule, LanguageSwitcherComponent],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex flex-col justify-center items-center text-white relative px-4">
      <div class="absolute top-4 right-4">
        <app-language-switcher></app-language-switcher>
      </div>

      <div class="text-center p-4 md:p-8">
        <h1 class="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4">{{ 'COMMON.APP_NAME' | translate }}</h1>
        <p class="text-base md:text-xl mb-6 md:mb-8 opacity-90 max-w-2xl mx-auto">{{ 'LANDING.HERO.SUBTITLE' | translate }}</p>
        
        <div class="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
          @if (authService.currentUserValue) {
            <button mat-raised-button color="accent" routerLink="/dashboard" class="px-6 sm:px-8 py-2 text-base sm:text-lg">
              {{ 'LANDING.HERO.GO_TO_DASHBOARD' | translate }}
            </button>
          } @else {
            <button mat-raised-button color="accent" routerLink="/login" class="px-6 sm:px-8 py-2 text-base sm:text-lg">{{ 'LANDING.HERO.LOGIN' | translate }}</button>
            <button mat-raised-button color="basic" routerLink="/register" class="px-6 sm:px-8 py-2 text-base sm:text-lg transition border-none">{{ 'LANDING.HERO.CTA' | translate }}</button>
          }
        </div>
      </div>
      
      <div class="mt-8 md:mt-12 grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-8 text-center max-w-4xl w-full">
        <div class="bg-white bg-opacity-10 p-4 md:p-6 rounded-lg backdrop-blur-sm">
            <h3 class="text-lg md:text-xl font-bold mb-2">{{ 'LANDING.FEATURES.TRACKING_TITLE' | translate }}</h3>
            <p class="opacity-80 text-sm md:text-base">{{ 'LANDING.FEATURES.TRACKING_DESC' | translate }}</p>
        </div>
        <div class="bg-white bg-opacity-10 p-4 md:p-6 rounded-lg backdrop-blur-sm">
            <h3 class="text-lg md:text-xl font-bold mb-2">{{ 'LANDING.FEATURES.BUDGETS_TITLE' | translate }}</h3>
            <p class="opacity-80 text-sm md:text-base">{{ 'LANDING.FEATURES.BUDGETS_DESC' | translate }}</p>
        </div>
        <div class="bg-white bg-opacity-10 p-4 md:p-6 rounded-lg backdrop-blur-sm">
            <h3 class="text-lg md:text-xl font-bold mb-2">{{ 'LANDING.FEATURES.GROWTH_TITLE' | translate }}</h3>
            <p class="opacity-80 text-sm md:text-base">{{ 'LANDING.FEATURES.GROWTH_DESC' | translate }}</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
        display: block;
    }
  `]
})
export class LandingPageComponent {
  authService = inject(AuthService);
}
