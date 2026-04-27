import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { DepartmentUserResponseDTO } from '../dtos/department-user-response.dto';
import { AssignUserDepartmentDTO } from '../dtos/assign-user-department.dto';

@Injectable({ providedIn: 'root' })
export class DepartmentUserService {

  private readonly BASE_URL = 'http://localhost:8888/api/department-users';

  constructor(private http: HttpClient) {}

  // POST /api/department-users/assign
  assignUser(dto: AssignUserDepartmentDTO): Observable<DepartmentUserResponseDTO> {
    return this.http.post<DepartmentUserResponseDTO>(`${this.BASE_URL}/assign`, dto);
  }

  // DELETE /api/department-users/unassign/{keycloakUserId}
  unassignUser(keycloakUserId: string): Observable<string> {
    return this.http.delete<string>(
      `${this.BASE_URL}/unassign/${keycloakUserId}`,
      { responseType: 'text' as 'json' }
    );
  }

  // GET /api/department-users/user/{keycloakUserId}
  getByUser(keycloakUserId: string): Observable<DepartmentUserResponseDTO> {
    return this.http.get<DepartmentUserResponseDTO>(`${this.BASE_URL}/user/${keycloakUserId}`);
  }

  // GET /api/department-users/department/{departmentId}
  getUsersByDepartment(departmentId: number): Observable<DepartmentUserResponseDTO[]> {
    return this.http.get<DepartmentUserResponseDTO[]>(`${this.BASE_URL}/department/${departmentId}`);
  }

  // GET /api/department-users/exists/{keycloakUserId}
  isUserAssigned(keycloakUserId: string): Observable<boolean> {
    return this.http.get<boolean>(`${this.BASE_URL}/exists/${keycloakUserId}`);
  }
}