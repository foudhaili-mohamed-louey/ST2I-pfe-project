import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ProjectRoleRequestDTO } from '../dtos/project-role-request.dto';
import { ProjectRoleResponseDTO } from '../dtos/project-role-response.dto';

@Injectable({ providedIn: 'root' })
export class ProjectRoleService {

  private readonly BASE_URL = 'http://localhost:8888/api/project-roles';

  constructor(private http: HttpClient) {}

  getAll(): Observable<ProjectRoleResponseDTO[]> {
    return this.http.get<ProjectRoleResponseDTO[]>(this.BASE_URL);
  }

  getById(id: number): Observable<ProjectRoleResponseDTO> {
    return this.http.get<ProjectRoleResponseDTO>(`${this.BASE_URL}/${id}`);
  }

  create(dto: ProjectRoleRequestDTO): Observable<ProjectRoleResponseDTO> {
    return this.http.post<ProjectRoleResponseDTO>(this.BASE_URL, dto);
  }

  update(id: number, dto: ProjectRoleRequestDTO): Observable<ProjectRoleResponseDTO> {
    return this.http.put<ProjectRoleResponseDTO>(`${this.BASE_URL}/${id}`, dto);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.BASE_URL}/${id}`);
  }
}