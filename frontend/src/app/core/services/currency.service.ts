import { Injectable, signal } from '@angular/core';

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'ARS';

export interface CurrencyConfig {
    code: CurrencyCode;
    symbol: string;
    rate: number; // relative to USD (base)
}

@Injectable({
    providedIn: 'root'
})
export class CurrencyService {
    // Definimos tasas fijas para demo (USD base = 1)
    private rates: Record<CurrencyCode, number> = {
        'USD': 1,
        'EUR': 0.91,
        'GBP': 0.78,
        'ARS': 980 // Tasas volátiles, ejemplo illustrative
    };

    private configs: Record<CurrencyCode, CurrencyConfig> = {
        'USD': { code: 'USD', symbol: '$', rate: 1 },
        'EUR': { code: 'EUR', symbol: '€', rate: 0.91 },
        'GBP': { code: 'GBP', symbol: '£', rate: 0.78 },
        'ARS': { code: 'ARS', symbol: '$', rate: 980 }
    };

    // Signal para la moneda actual
    readonly currentCurrency = signal<CurrencyConfig>(this.configs['USD']);

    constructor() {
        // Recuperar preferencia
        const stored = localStorage.getItem('currency') as CurrencyCode;
        if (stored && this.configs[stored]) {
            this.setCurrency(stored);
        }
    }

    setCurrency(code: CurrencyCode) {
        if (this.configs[code]) {
            this.currentCurrency.set(this.configs[code]);
            localStorage.setItem('currency', code);
        }
    }

    getAvailableCurrencies(): CurrencyConfig[] {
        return Object.values(this.configs);
    }

    convert(amount: number): number {
        return amount * this.currentCurrency().rate;
    }
}
