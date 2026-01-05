import { Routes } from '@angular/router';
import { authGuard, noAuthGuard } from './core/guards/auth.guard';

export const routes: Routes = [
    {
        path: 'login',
        loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent),
        canActivate: [noAuthGuard],
        data: { animation: 'LoginPage' }
    },
    {
        path: 'register',
        loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent),
        canActivate: [noAuthGuard],
        data: { animation: 'RegisterPage' }
    },
    {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
        canActivate: [authGuard],
        data: { animation: 'DashboardPage' }
    },
    {
        path: 'accounts',
        loadComponent: () => import('./features/accounts/pages/accounts-list/accounts-list.component').then(m => m.AccountsListComponent),
        canActivate: [authGuard],
        data: { animation: 'AccountsPage' }
    },
    {
        path: 'transactions',
        loadComponent: () => import('./features/transactions/pages/transactions-list/transactions-list.component').then(m => m.TransactionsListComponent),
        canActivate: [authGuard],
        data: { animation: 'TransactionsPage' }
    },
    {
        path: 'budgets',
        loadComponent: () => import('./features/budgets/pages/budgets-list/budgets-list.component').then(m => m.BudgetsListComponent),
        canActivate: [authGuard],
        data: { animation: 'BudgetsPage' }
    },
    {
        path: 'goals',
        loadComponent: () => import('./features/goals/pages/goals-list/goals-list.component').then(m => m.GoalsListComponent),
        canActivate: [authGuard],
        data: { animation: 'GoalsPage' }
    },
    {
        path: 'categories',
        loadComponent: () => import('./features/categories/pages/categories-list/categories-list.component').then(m => m.CategoriesListComponent),
        canActivate: [authGuard],
        data: { animation: 'CategoriesPage' }
    },
    {
        path: 'reports',
        loadComponent: () => import('./features/reports/pages/reports-page/reports-page.component').then(m => m.ReportsPageComponent),
        canActivate: [authGuard],
        data: { animation: 'ReportsPage' }
    },
    {
        path: 'profile',
        loadComponent: () => import('./features/profile/pages/profile-page/profile-page.component').then(m => m.ProfilePageComponent),
        canActivate: [authGuard],
        data: { animation: 'ProfilePage' }
    },
    {
        path: '',
        loadComponent: () => import('./features/landing/pages/landing-page/landing-page.component').then(m => m.LandingPageComponent),
        canActivate: [noAuthGuard],
        data: { animation: 'LandingPage' }
    }
];

