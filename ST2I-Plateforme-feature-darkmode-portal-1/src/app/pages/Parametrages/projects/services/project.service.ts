import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { ProjectResponseDTO }         from '../dtos/project/project-response.dto';
import { CreateProjectRequestDTO }    from '../dtos/project/create-project-request.dto';
import { UpdateProjectRequestDTO }    from '../dtos/project/update-project-request.dto';
import { ProjectStatus }              from '../dtos/project/project-status.enum';
import { AssignDepartmentRequestDTO } from '../dtos/project-department/assign-department-request.dto';

@Injectable({ providedIn: 'root' })
export class ProjectService {

  private readonly API = 'http://localhost:8888/api/projects';

  constructor(private http: HttpClient) {}

  createProject(dto: CreateProjectRequestDTO): Observable<ProjectResponseDTO> {
    return this.http.post<ProjectResponseDTO>(this.API, dto);
  }

  getAllProjects(): Observable<ProjectResponseDTO[]> {
    return this.http.get<ProjectResponseDTO[]>(this.API);
  }

  getProjectById(id: number): Observable<ProjectResponseDTO> {
    return this.http.get<ProjectResponseDTO>(`${this.API}/${id}`);
  }

  getProjectsByStatus(status: ProjectStatus): Observable<ProjectResponseDTO[]> {
    return this.http.get<ProjectResponseDTO[]>(`${this.API}/status/${status}`);
  }

  updateProject(id: number, dto: UpdateProjectRequestDTO): Observable<ProjectResponseDTO> {
    return this.http.put<ProjectResponseDTO>(`${this.API}/${id}`, dto);
  }

  moveToReady(id: number): Observable<ProjectResponseDTO> {
    return this.http.post<ProjectResponseDTO>(`${this.API}/${id}/ready`, {});
  }

  startProject(id: number): Observable<ProjectResponseDTO> {
    return this.http.post<ProjectResponseDTO>(`${this.API}/${id}/start`, {});
  }

  endProject(id: number): Observable<ProjectResponseDTO> {
    return this.http.post<ProjectResponseDTO>(`${this.API}/${id}/end`, {});
  }

  assignDepartment(id: number, dto: AssignDepartmentRequestDTO): Observable<ProjectResponseDTO> {
    return this.http.post<ProjectResponseDTO>(`${this.API}/${id}/departments`, dto);
  }

  unlinkDepartment(projectId: number, departmentId: number): Observable<ProjectResponseDTO> {
    return this.http.delete<ProjectResponseDTO>(`${this.API}/${projectId}/departments/${departmentId}`);
  }
}