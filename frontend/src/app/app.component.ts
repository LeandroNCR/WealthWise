import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterModule, ChildrenOutletContexts } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule, MatSidenav } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { AuthService } from './core/services/auth.service';
import { LoaderComponent } from './shared/components/loader/loader.component';
import { LanguageSwitcherComponent } from './shared/components/language-switcher/language-switcher.component';
import { CurrencySwitcherComponent } from './shared/components/currency-switcher/currency-switcher.component';

import { ThemeService } from './core/services/theme.service';
import { fadeAnimation } from './route-animations';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterModule, MatSidenavModule, MatToolbarModule, MatButtonModule, MatIconModule, MatListModule, TranslateModule, LoaderComponent, LanguageSwitcherComponent, CurrencySwitcherComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  animations: [fadeAnimation]
})
export class AppComponent {
  title = 'frontend';
  user$ = this.authService.currentUser;

  // Responsive: detect mobile/tablet viewports
  isMobile = signal(false);
  private breakpointObserver = inject(BreakpointObserver);

  constructor(
    public authService: AuthService,
    private themeService: ThemeService,
    private translate: TranslateService,
    private contexts: ChildrenOutletContexts
  ) {
    this.translate.addLangs(['en', 'es']);
    this.translate.setDefaultLang('es');
    const browserLang = this.translate.getBrowserLang();
    const storedLang = localStorage.getItem('language');
    this.translate.use(storedLang || (browserLang && browserLang.match(/en|es/) ? browserLang : 'es'));

    // Subscribe to breakpoint changes for responsive layout
    this.breakpointObserver
      .observe([Breakpoints.Handset, Breakpoints.TabletPortrait])
      .subscribe(result => this.isMobile.set(result.matches));
  }

  getRouteAnimationData() {
    return this.contexts.getContext('primary')?.route?.snapshot?.data?.['animation'];
  }

  // Auto-close sidenav on mobile when navigating
  onNavClick(sidenav: MatSidenav) {
    if (this.isMobile()) {
      sidenav.close();
    }
  }
}
