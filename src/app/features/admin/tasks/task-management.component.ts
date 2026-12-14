
import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  HttpClient,
  HttpParams
} from '@angular/common/http';

import {
  RouterLink,
  RouterLinkActive
} from '@angular/router';

import { environment } from '../../../../environments/environment';

interface Task {
  id: number;
  title: string;
  description: string | null;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'done';
  dueDate: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  assignee?: {
    id: number;
    name: string;
    email: string;
  } | null;
}

interface TaskResponse {
  success: boolean;
  data: Task[];
}

interface SingleTaskResponse {
  success: boolean;
  message?: string;
  data: Task;
}

interface AISummaryResponse {
  success: boolean;
  message?: string;
  data: {
    summary: string;
    totalTasks?: number;
  };
}

@Component({
  selector: 'app-task-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './task-management.component.html',
  styleUrl: './task-management.component.css'
})
export class TaskManagementComponent implements OnInit {

  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);

  private apiUrl = `${environment.apiUrl}/tasks`;

  tasks: Task[] = [];

  loading = false;
  saving = false;
  summaryLoading = false;

  errorMessage = '';
  successMessage = '';

  aiSummary = '';
  showSummary = false;

  searchTerm = '';
  selectedStatus = '';
  selectedPriority = '';

  showForm = false;
  isEditing = false;
  editingTaskId: number | null = null;

  formData = {
    title: '',
    description: '',
    priority: 'medium' as 'low' | 'medium' | 'high',
    status: 'pending' as 'pending' | 'done',
    dueDate: ''
  };

  ngOnInit(): void {
    this.loadTasks();
  }

  // GET: Load tasks
  loadTasks(): void {
    this.loading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    let params = new HttpParams();

    if (this.searchTerm.trim()) {
      params = params.set('search', this.searchTerm.trim());
    }

    if (this.selectedStatus) {
      params = params.set('status', this.selectedStatus);
    }

    if (this.selectedPriority) {
      params = params.set('priority', this.selectedPriority);
    }

    this.http.get<TaskResponse>(this.apiUrl, { params }).subscribe({

      next: (response) => {
        this.tasks = response.data || [];
        this.loading = false;
        this.cdr.detectChanges();

        console.log('TASKS DISPLAYED:', this.tasks);
      },

      error: (error) => {
        console.error('TASK API ERROR:', error);

        this.errorMessage =
          error.error?.message ||
          error.error?.error?.message ||
          'Unable to load tasks. Please try again.';

        this.loading = false;
        this.cdr.detectChanges();
      }

    });
  }

  // Refresh task list
  refreshTasks(): void {
    this.successMessage = '';
    this.errorMessage = '';
    this.loadTasks();
  }

  // Generate task summary
  summarizeTasks(): void {
    console.log('SUMMARIZE BUTTON CLICKED');

    if (this.summaryLoading) return;

    this.summaryLoading = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.aiSummary = '';
    this.showSummary = false;

    this.cdr.detectChanges();

    this.http.post<AISummaryResponse>(
      `${this.apiUrl}/summarize`,
      {}
    ).subscribe({

      next: (response) => {
        console.log('AI SUMMARY RESPONSE RECEIVED:', response);

        this.aiSummary =
          response.data?.summary || 'No summary was returned.';

        this.showSummary = true;
        this.summaryLoading = false;

        this.successMessage =
          response.message ||
          'Task summary generated successfully.';

        this.cdr.detectChanges();

        console.log('AI SUMMARY STATE:', {
          summaryLoading: this.summaryLoading,
          showSummary: this.showSummary,
          aiSummary: this.aiSummary
        });
      },

      error: (error) => {
        console.error('TASK SUMMARY ERROR:', error);

        this.summaryLoading = false;

        this.errorMessage =
          error.error?.message ||
          error.error?.error?.message ||
          'Unable to generate task summary. Please try again.';

        this.cdr.detectChanges();

        console.log('AI SUMMARY ERROR STATE:', {
          summaryLoading: this.summaryLoading,
          errorMessage: this.errorMessage
        });
      }

    });
  }

  // Close summary
  closeSummary(): void {
    this.showSummary = false;
    this.aiSummary = '';
    this.cdr.detectChanges();
  }

  // Search and filter
  applyFilters(): void {
    this.loadTasks();
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedStatus = '';
    this.selectedPriority = '';
    this.loadTasks();
  }

  // Open create form
  openCreateForm(): void {
    this.resetForm();

    this.showForm = true;
    this.isEditing = false;

    this.errorMessage = '';
    this.successMessage = '';

    this.cdr.detectChanges();
  }

  // Open edit form
  openEditForm(task: Task): void {
    console.log('EDIT BUTTON CLICKED:', task);

    this.formData = {
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate
        ? task.dueDate.substring(0, 10)
        : ''
    };

    this.editingTaskId = task.id;
    this.isEditing = true;
    this.showForm = true;

    this.successMessage = '';
    this.errorMessage = '';

    this.cdr.detectChanges();

    console.log('EDIT FORM OPEN:', this.showForm);
  }

  // POST / PUT: Save task
  saveTask(): void {
    if (!this.formData.title.trim()) {
      this.errorMessage = 'Please enter a task title.';
      this.cdr.detectChanges();
      return;
    }

    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';

    const taskData = {
      title: this.formData.title.trim(),
      description: this.formData.description.trim() || null,
      priority: this.formData.priority,
      status: this.formData.status,
      dueDate: this.formData.dueDate || null
    };

    const request = this.isEditing && this.editingTaskId !== null
      ? this.http.put<SingleTaskResponse>(
          `${this.apiUrl}/${this.editingTaskId}`,
          taskData
        )
      : this.http.post<SingleTaskResponse>(
          this.apiUrl,
          taskData
        );

    request.subscribe({

      next: (response) => {
        const wasEditing = this.isEditing;

        this.saving = false;
        this.showForm = false;

        this.successMessage =
          response.message ||
          (wasEditing
            ? 'Task updated successfully.'
            : 'Task created successfully.');

        this.resetForm();
        this.loadTasks();
        this.cdr.detectChanges();
      },

      error: (error) => {
        console.error('SAVE TASK ERROR:', error);

        this.saving = false;

        this.errorMessage =
          error.error?.message ||
          error.error?.error?.message ||
          'Unable to save task. Please try again.';

        this.cdr.detectChanges();
      }

    });
  }

  // DELETE: Soft-delete task
  deleteTask(task: Task): void {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${task.title}"?`
    );

    if (!confirmed) return;

    this.errorMessage = '';
    this.successMessage = '';

    this.http.delete(`${this.apiUrl}/${task.id}`).subscribe({

      next: () => {
        this.successMessage = 'Task deleted successfully.';
        this.loadTasks();
      },

      error: (error) => {
        console.error('DELETE TASK ERROR:', error);

        this.errorMessage =
          error.error?.message ||
          error.error?.error?.message ||
          'Unable to delete task.';

        this.cdr.detectChanges();
      }

    });
  }

  // Change task status
  toggleStatus(task: Task): void {
    const newStatus =
      task.status === 'pending' ? 'done' : 'pending';

    this.http.put(`${this.apiUrl}/${task.id}`, {
      status: newStatus
    }).subscribe({

      next: () => {
        this.successMessage = 'Task status updated.';
        this.loadTasks();
      },

      error: (error) => {
        console.error('UPDATE STATUS ERROR:', error);

        this.errorMessage =
          error.error?.message ||
          error.error?.error?.message ||
          'Unable to update task status.';

        this.cdr.detectChanges();
      }

    });
  }

  // Close form
  cancelForm(): void {
    this.showForm = false;
    this.resetForm();
    this.errorMessage = '';

    this.cdr.detectChanges();
  }

  // Reset form fields
  private resetForm(): void {
    this.formData = {
      title: '',
      description: '',
      priority: 'medium',
      status: 'pending',
      dueDate: ''
    };

    this.editingTaskId = null;
    this.isEditing = false;
  }

}
