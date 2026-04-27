import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { TeamResponseDTO }      from '../dtos/team/team-response.dto';
import { CreateTeamRequestDTO } from '../dtos/team/create-team-request.dto';
import { UpdateTeamRequestDTO } from '../dtos/team/update-team-request.dto';

@Injectable({ providedIn: 'root' })
export class TeamService {

  private readonly BASE = 'http://localhost:8888/api/projects';

  constructor(private http: HttpClient) {}

  private url(projectId: number): string {
    return `${this.BASE}/${projectId}/teams`;
  }

  createTeam(projectId: number, dto: CreateTeamRequestDTO): Observable<TeamResponseDTO> {
    return this.http.post<TeamResponseDTO>(this.url(projectId), dto);
  }

  getTeamsByProject(projectId: number): Observable<TeamResponseDTO[]> {
    return this.http.get<TeamResponseDTO[]>(this.url(projectId));
  }

  getTeamById(projectId: number, teamId: number): Observable<TeamResponseDTO> {
    return this.http.get<TeamResponseDTO>(`${this.url(projectId)}/${teamId}`);
  }

  updateTeam(projectId: number, teamId: number, dto: UpdateTeamRequestDTO): Observable<TeamResponseDTO> {
    return this.http.put<TeamResponseDTO>(`${this.url(projectId)}/${teamId}`, dto);
  }

  deleteTeam(projectId: number, teamId: number): Observable<void> {
    return this.http.delete<void>(`${this.url(projectId)}/${teamId}`);
  }
}