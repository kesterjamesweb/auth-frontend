
import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpParams } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../../environments/environment';

interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'user';
  isActive: boolean;
  isVerified: boolean;
  age: number | null;
  createdAt: string;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  meta?: {
    total: number;
    page: number;
    limit: number;
  };
}

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-management.component.html',
  styleUrl: './user-management.component.css'
})
export class UserManagementComponent implements OnInit {

  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/users`;

  users = signal<User[]>([]);
  loading = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  showForm = signal(false);
  editingUserId = signal<number | null>(null);

  searchTerm = '';
  currentPage = 1;
  totalUsers = 0;
  pageSize = 10;

  formData = {
    name: '',
    email: '',
    password: '',
    age: null as number | null,
    role: 'user' as 'admin' | 'user'
  };

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    const params = new HttpParams()
      .set('page', this.currentPage)
      .set('limit', this.pageSize)
      .set('sort', 'createdAt')
      .set('order', 'DESC');

    this.http.get<PaginatedResponse<User>>(this.apiUrl, { params })
      .subscribe({
        next: response => {
          this.users.set(response.data || []);
          this.totalUsers = response.meta?.total ?? response.data.length;
          this.loading.set(false);
        },
        error: error => {
          this.errorMessage.set(
            error.error?.error?.message || 'Failed to load users.'
          );
          this.loading.set(false);
        }
      });
  }

  openCreateForm(): void {
    this.editingUserId.set(null);

    this.formData = {
      name: '',
      email: '',
      password: '',
      age: null,
      role: 'user'
    };

    this.showForm.set(true);
    this.clearMessages();
  }

  openEditForm(user: User): void {
    this.editingUserId.set(user.id);

    this.formData = {
      name: user.name,
      email: user.email,
      password: '',
      age: user.age,
      role: user.role
    };

    this.showForm.set(true);
    this.clearMessages();
  }

  closeForm(): void {
    this.showForm.set(false);
    this.editingUserId.set(null);
  }

  saveUser(): void {
    this.clearMessages();

    const id = this.editingUserId();

    if (id === null && !this.formData.password) {
      this.errorMessage.set('Password is required.');
      return;
    }

    const payload: Record<string, unknown> = {
      name: this.formData.name.trim(),
      email: this.formData.email.trim(),
      age: this.formData.age
    };

    if (id === null) {
      payload['password'] = this.formData.password;
      payload['role'] = this.formData.role;

      this.http.post<ApiResponse<User>>(this.apiUrl, payload)
        .subscribe({
          next: () => {
            this.successMessage.set('User created successfully.');
            this.closeForm();
            this.loadUsers();
          },
          error: error => {
            this.errorMessage.set(
              error.error?.error?.message || 'Failed to create user.'
            );
          }
        });

      return;
    }

    this.http.put<ApiResponse<User>>(`${this.apiUrl}/${id}`, payload)
      .subscribe({
        next: () => {
          this.successMessage.set('User updated successfully.');
          this.closeForm();
          this.loadUsers();
        },
        error: error => {
          this.errorMessage.set(
            error.error?.error?.message || 'Failed to update user.'
          );
        }
      });
  }

  changeRole(user: User, role: 'admin' | 'user'): void {
    this.clearMessages();

    this.http.patch<ApiResponse<User>>(
      `${this.apiUrl}/${user.id}/role`,
      { role }
    ).subscribe({
      next: () => {
        this.successMessage.set('User role updated successfully.');
        this.loadUsers();
      },
      error: error => {
        this.errorMessage.set(
          error.error?.error?.message || 'Failed to update role.'
        );
      }
    });
  }

  toggleStatus(user: User): void {
    this.clearMessages();

    this.http.put<ApiResponse<User>>(
      `${this.apiUrl}/${user.id}`,
      { isActive: !user.isActive }
    ).subscribe({
      next: () => {
        this.successMessage.set('Account status updated.');
        this.loadUsers();
      },
      error: error => {
        this.errorMessage.set(
          error.error?.error?.message || 'Failed to update account status.'
        );
      }
    });
  }

  deleteUser(user: User): void {
    const confirmed = confirm(
      `Are you sure you want to delete ${user.name}?`
    );

    if (!confirmed) return;

    this.clearMessages();

    this.http.delete(`${this.apiUrl}/${user.id}`)
      .subscribe({
        next: () => {
          this.successMessage.set('User deleted successfully.');
          this.loadUsers();
        },
        error: error => {
          this.errorMessage.set(
            error.error?.error?.message || 'Failed to delete user.'
          );
        }
      });
  }

  get filteredUsers(): User[] {
    const term = this.searchTerm.toLowerCase().trim();

    if (!term) return this.users();

    return this.users().filter(user =>
      user.name.toLowerCase().includes(term) ||
      user.email.toLowerCase().includes(term) ||
      user.role.toLowerCase().includes(term)
    );
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.totalUsers / this.pageSize));
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadUsers();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.loadUsers();
    }
  }

  clearMessages(): void {
    this.errorMessage.set('');
    this.successMessage.set('');
  }
}
