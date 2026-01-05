import { Pipe, PipeTransform } from '@angular/core';
import { CurrencyService } from '../../core/services/currency.service';
import { CurrencyPipe } from '@angular/common';

@Pipe({
    name: 'dynamicCurrency',
    standalone: true,
    pure: false // Impure to react to signal changes automatically (or use async pipe pattern, but impure is easier for global switch)
})
export class DynamicCurrencyPipe implements PipeTransform {

    constructor(private currencyService: CurrencyService) { }

    transform(value: number | null | undefined): string | null {
        if (value === null || value === undefined) return null;

        const current = this.currencyService.currentCurrency();
        const convertedValue = value * current.rate;

        // Use standard CurrencyPipe logic manually or creating a new instance
        // We simulate basic formatting according to locale
        return new Intl.NumberFormat(undefined, {
            style: 'currency',
            currency: current.code
        }).format(convertedValue);
    }
}
