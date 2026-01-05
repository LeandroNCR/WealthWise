import { Injectable, signal, effect, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({ providedIn: 'root' })
export class ThemeService {
    isDark = signal<boolean>(false);

    constructor(@Inject(PLATFORM_ID) private platformId: Object) {
        if (isPlatformBrowser(this.platformId)) {
            // Check system preference or saved preference
            const saved = localStorage.getItem('theme');
            if (saved) {
                this.isDark.set(saved === 'dark');
            } else {
                const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                this.isDark.set(prefersDark);
            }

            // React to changes
            effect(() => {
                const isDark = this.isDark();
                if (isDark) {
                    document.body.classList.add('dark-theme');
                    document.body.classList.add('dark'); // For Tailwind
                    localStorage.setItem('theme', 'dark');
                } else {
                    document.body.classList.remove('dark-theme');
                    document.body.classList.remove('dark'); // For Tailwind
                    localStorage.setItem('theme', 'light');
                }
            });
        }
    }

    toggleTheme() {
        this.isDark.update(v => !v);
    }

    setTheme(isDark: boolean) {
        this.isDark.set(isDark);
    }
}
