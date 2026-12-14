
import {
  Component,
  inject,
  signal,
  computed,
  OnInit
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService, User } from '../../core/services/auth.service';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css'
})
export class AdminDashboardComponent implements OnInit {

  private authService = inject(AuthService);
  private router = inject(Router);

  // Latest user information
  private userSignal = signal<User | null>(
    this.authService.currentUser()
  );

  currentUser = computed(() => this.userSignal());

  // Session verification
  sessionChecking = signal(false);
  sessionMessage = signal('');
  sessionVerified = signal(false);

  // Load current user information when Overview opens
  ngOnInit(): void {
    this.loadCurrentUser();
  }

  loadCurrentUser(): void {
    this.authService.getCurrentUser().subscribe({
      next: (user) => {
        this.userSignal.set(user);
      },
      error: (error) => {
        console.error('Failed to load current user:', error);
      }
    });
  }

  logout(): void {
    this.authService.logout();
  }

  navigateTo(path: string): void {
    this.router.navigate([path]);
  }

  openTasks(): void {
    this.router.navigate(['/admin/tasks']);
  }

  verifySession(): void {
    this.sessionChecking.set(true);
    this.sessionMessage.set('');
    this.sessionVerified.set(false);

    this.authService.getCurrentUser().subscribe({
      next: (user) => {
        this.userSignal.set(user);
        this.sessionChecking.set(false);
        this.sessionVerified.set(true);
        this.sessionMessage.set('Your session is valid.');
      },
      error: () => {
        this.sessionChecking.set(false);
        this.sessionVerified.set(false);
        this.sessionMessage.set(
          'Session verification failed. Please log in again.'
        );
      }
    });
  }
}
