
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface RoleCount {
    id: 'admin' | 'user';
    name: string;
    users: number;
}

export interface RoleCountsResponse {
    roles: RoleCount[];
    totalUsers: number;
}

export interface RolePermission {
    id: number;
    role: 'admin' | 'user';
    permission: string;
    enabled: boolean;
    createdAt: Date;
    updatedAt: Date;
}

interface ApiResponse<T> {
    success: boolean;
    data: T;
    message?: string;
}

@Injectable({
    providedIn: 'root'
})
export class RoleService {

    private http = inject(HttpClient);

    private apiUrl = environment.apiUrl;

    // Get actual user counts
    getRoleCounts(): Observable<ApiResponse<RoleCountsResponse>> {
        return this.http.get<ApiResponse<RoleCountsResponse>>(
            `${this.apiUrl}/users/role-counts`
        );
    }

    // Get all saved permissions
    getAllPermissions(): Observable<ApiResponse<RolePermission[]>> {
        return this.http.get<ApiResponse<RolePermission[]>>(
            `${this.apiUrl}/role-permissions`
        );
    }

    // Update and save a permission
    updatePermission(
        role: 'admin' | 'user',
        permission: string,
        enabled: boolean
    ): Observable<ApiResponse<RolePermission>> {
        return this.http.put<ApiResponse<RolePermission>>(
            `${this.apiUrl}/role-permissions/${role}`,
            {
                permission,
                enabled
            }
        );
    }
}
