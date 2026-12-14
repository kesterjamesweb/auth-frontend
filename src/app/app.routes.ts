import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';
import { adminGuard } from './core/guards/admin.guard';
import { userDashboardGuard } from './core/guards/user-dashboard.guard';

export const routes: Routes = [

  // AUTHENTICATION
  {
    path: 'auth',
    canActivate: [guestGuard],
    children: [
      {
        path: 'login',
        loadComponent: () =>
          import('./features/auth/login/login.component')
            .then(m => m.LoginComponent)
      },
      {
        path: 'register',
        loadComponent: () =>
          import('./features/auth/register/register.component')
            .then(m => m.RegisterComponent)
      },
      {
        path: 'forgot-password',
        loadComponent: () =>
          import('./features/auth/forgot-password/forgot-password.component')
            .then(m => m.ForgotPasswordComponent)
      },
      {
        path: 'reset-password',
        loadComponent: () =>
          import('./features/auth/reset-password/reset-password.component')
            .then(m => m.ResetPasswordComponent)
      }
    ]
  },

  // EMAIL VERIFICATION
  {
    path: 'verify-email',
    loadComponent: () =>
      import('./features/auth/verify-email/verify-email.component')
        .then(m => m.VerifyEmailComponent)
  },

  // ADMIN PANEL
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./features/admin/layout/admin-layout.component')
        .then(m => m.AdminLayoutComponent),

    children: [
      {
        path: '',
        redirectTo: 'overview',
        pathMatch: 'full'
      },
      {
        path: 'overview',
        loadComponent: () =>
          import('./features/admin/admin-dashboard.component')
            .then(m => m.AdminDashboardComponent)
      },
      {
        path: 'tasks',
        loadComponent: () =>
          import('./features/admin/tasks/task-management.component')
            .then(m => m.TaskManagementComponent)
      },
      {
        path: 'users',
        loadComponent: () =>
          import('./features/admin/users/user-management.component')
            .then(m => m.UserManagementComponent)
      },
      {
        path: 'roles',
        loadComponent: () =>
          import('./features/admin/roles/role-management/role-management')
            .then(m => m.RoleManagement)
      }
    ]
  },

  // REGULAR USER DASHBOARD
  {
    path: 'dashboard',
    canActivate: [authGuard, userDashboardGuard],
    loadComponent: () =>
      import('./features/dashboard/dashboard.component')
        .then(m => m.DashboardComponent)
  },

  // REGULAR USER TASKS (Added)
  {
    path: 'tasks',
    canActivate: [authGuard, userDashboardGuard],
    loadComponent: () =>
      import('./features/admin/tasks/task-management.component')
        .then(m => m.TaskManagementComponent)
  },

  // DEFAULT ROUTE
  {
    path: '',
    redirectTo: '/auth/login',
    pathMatch: 'full'
  },

  // UNKNOWN ROUTES
  {
    path: '**',
    redirectTo: '/auth/login'
  }

];