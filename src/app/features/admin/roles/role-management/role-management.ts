
import { Component, OnInit, inject } from '@angular/core';
import { forkJoin } from 'rxjs';
import { RoleService, RoleCount, RolePermission as RolePermissionRecord } from '../../../../core/services/role';

type RoleId = 'admin' | 'user';

interface RolePermission {
  name: string;
  key: string;
  description: string;
  enabled: boolean;
}

interface SystemRole {
  id: RoleId;
  name: string;
  description: string;
  users: number;
  permissions: RolePermission[];
}

@Component({
  selector: 'app-role-management',
  imports: [],
  templateUrl: './role-management.html',
  styleUrl: './role-management.css',
})
export class RoleManagement implements OnInit {

  private roleService = inject(RoleService);

  loading = false;
  savingPermissions = false;
  errorMessage = '';

  private originalPermissions: RolePermission[] = [];

  private pendingChanges: {
    role: RoleId;
    permission: string;
    enabled: boolean;
  }[] = [];

  roles: SystemRole[] = [
    {
      id: 'admin',
      name: 'Administrator',
      description: 'Full access to system management.',
      users: 0,
      permissions: [
        { name: 'Manage Users', key: 'manage_users', description: 'Create, edit, and manage user accounts.', enabled: true },
        { name: 'Manage Tasks', key: 'manage_tasks', description: 'Manage all system tasks.', enabled: true },
        { name: 'View Dashboard', key: 'view_dashboard', description: 'Access the admin dashboard.', enabled: true },
        { name: 'Manage Roles', key: 'manage_roles', description: 'Manage roles and permissions.', enabled: true },
        { name: 'Manage Settings', key: 'manage_settings', description: 'Access system settings.', enabled: true }
      ]
    },
    {
      id: 'user',
      name: 'Regular User',
      description: 'Access to personal account features.',
      users: 0,
      permissions: [
        { name: 'Manage Own Tasks', key: 'manage_own_tasks', description: 'Create and manage personal tasks.', enabled: true },
        { name: 'View Dashboard', key: 'view_dashboard', description: 'Access the personal dashboard.', enabled: true },
        { name: 'Update Profile', key: 'update_profile', description: 'Edit personal account information.', enabled: true },
        { name: 'Manage Users', key: 'manage_users', description: 'Manage other user accounts.', enabled: false },
        { name: 'Manage Settings', key: 'manage_settings', description: 'Access system settings.', enabled: false }
      ]
    }
  ];

  selectedRole: SystemRole | null = null;

  ngOnInit(): void {
    this.loadRoleCounts();
    this.loadRolePermissions();
  }

  // Load actual user counts from MySQL
  loadRoleCounts(): void {
    this.roleService.getRoleCounts().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          response.data.roles.forEach((roleCount: RoleCount) => {
            const existingRole = this.roles.find(
              role => role.id === roleCount.id
            );

            if (existingRole) {
              existingRole.users = roleCount.users;
            }
          });
        }
      },
      error: (error) => {
        console.error('Failed to load role counts:', error);
        this.errorMessage = 'Unable to load role counts.';
      }
    });
  }

  // Load saved permissions from MySQL
  loadRolePermissions(): void {
    this.loading = true;
    this.errorMessage = '';

    this.roleService.getAllPermissions().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          response.data.forEach((record: RolePermissionRecord) => {
            const role = this.roles.find(
              item => item.id === record.role
            );

            if (role) {
              const permission = role.permissions.find(
                item => item.key === record.permission
              );

              if (permission) {
                permission.enabled = record.enabled;
              }
            }
          });
        }

        this.loading = false;
      },
      error: (error) => {
        console.error('Failed to load permissions:', error);
        this.errorMessage = 'Unable to load saved permissions.';
        this.loading = false;
      }
    });
  }

  openPermissions(role: SystemRole): void {
    this.selectedRole = role;

    this.originalPermissions = role.permissions.map(permission => ({
      ...permission
    }));

    this.pendingChanges = [];
    this.errorMessage = '';
  }

  closePermissions(): void {
    if (this.selectedRole) {
      this.selectedRole.permissions = this.originalPermissions.map(
        permission => ({ ...permission })
      );
    }

    this.pendingChanges = [];
    this.selectedRole = null;
    this.errorMessage = '';
  }

  // Track permission changes
  togglePermission(permission: RolePermission): void {
    if (!this.selectedRole || this.savingPermissions) {
      return;
    }

    permission.enabled = !permission.enabled;

    const existingChange = this.pendingChanges.find(
      change =>
        change.role === this.selectedRole!.id &&
        change.permission === permission.key
    );

    if (existingChange) {
      existingChange.enabled = permission.enabled;
    } else {
      this.pendingChanges.push({
        role: this.selectedRole.id,
        permission: permission.key,
        enabled: permission.enabled
      });
    }
  }

  // Save permission changes to MySQL
  savePermissions(): void {
    if (this.pendingChanges.length === 0) {
      this.selectedRole = null;
      return;
    }

    this.savingPermissions = true;
    this.errorMessage = '';

    const requests = this.pendingChanges.map(change =>
      this.roleService.updatePermission(
        change.role,
        change.permission,
        change.enabled
      )
    );

    forkJoin(requests).subscribe({
      next: () => {
        this.pendingChanges = [];
        this.originalPermissions = [];
        this.selectedRole = null;
        this.savingPermissions = false;

        console.log('Permissions successfully saved to MySQL.');
      },
      error: (error) => {
        console.error('Failed to save permissions:', error);

        this.errorMessage =
          'Failed to save permissions. Please try again.';

        this.savingPermissions = false;
      }
    });
  }

  get totalUsers(): number {
    return this.roles.reduce(
      (total, role) => total + role.users,
      0
    );
  }
}
