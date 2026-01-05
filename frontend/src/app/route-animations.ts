import {
    trigger,
    transition,
    style,
    query,
    group,
    animate,
} from '@angular/animations';

export const slideInAnimation = trigger('routeAnimations', [
    transition('* <=> *', [
        style({ position: 'relative' }),
        query(':enter, :leave', [
            style({
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
            }),
        ], { optional: true }),
        query(':enter', [
            style({ left: '-100%', opacity: 0 }),
        ], { optional: true }),
        group([
            query(':leave', [
                animate('300ms ease-out', style({ left: '100%', opacity: 0 })),
            ], { optional: true }),
            query(':enter', [
                animate('300ms ease-out', style({ left: '0%', opacity: 1 })),
            ], { optional: true }),
        ]),
    ]),
]);

export const fader = trigger('routeAnimations', [
    transition('* <=> *', [
        query(':enter, :leave', [
            style({
                position: 'absolute',
                left: 0,
                width: '100%',
                opacity: 0,
                transform: 'scale(0) translateY(100%)',
            }),
        ], { optional: true }),
        query(':enter', [
            animate('600ms ease', style({ opacity: 1, transform: 'scale(1) translateY(0)' })),
        ], { optional: true }),
    ]),
]);

export const fadeAnimation = trigger('routeAnimations', [
    transition('* => *', [
        query(':enter', [style({ opacity: 0 })], { optional: true }),
        query(
            ':leave',
            [style({ opacity: 1 }), animate('0.2s', style({ opacity: 0 }))],
            { optional: true }
        ),
        query(
            ':enter',
            [style({ opacity: 0 }), animate('0.2s', style({ opacity: 1 }))],
            { optional: true }
        )
    ])
]);
