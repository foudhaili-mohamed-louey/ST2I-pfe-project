import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { TeamMemberResponseDTO }      from '../dtos/team/team-member-response.dto';
import { AddMemberRequestDTO }        from '../dtos/team/add-member-request.dto';
import { AssignSupervisorRequestDTO } from '../dtos/team/assign-supervisor-request.dto';

@Injectable({ providedIn: 'root' })
export class TeamMemberService {

  private readonly BASE = 'http://localhost:8888/api/projects';

  constructor(private http: HttpClient) {}

  private url(projectId: number, teamId: number): string {
    return `${this.BASE}/${projectId}/teams/${teamId}/members`;
  }

  addMember(projectId: number, teamId: number, dto: AddMemberRequestDTO): Observable<TeamMemberResponseDTO> {
    return this.http.post<TeamMemberResponseDTO>(this.url(projectId, teamId), dto);
  }

  getMembers(projectId: number, teamId: number): Observable<TeamMemberResponseDTO[]> {
    return this.http.get<TeamMemberResponseDTO[]>(this.url(projectId, teamId));
  }

  removeMember(projectId: number, teamId: number, memberId: number): Observable<void> {
    return this.http.delete<void>(`${this.url(projectId, teamId)}/${memberId}`);
  }

  assignSupervisor(projectId: number, teamId: number, memberId: number, dto: AssignSupervisorRequestDTO): Observable<TeamMemberResponseDTO> {
    return this.http.patch<TeamMemberResponseDTO>(`${this.url(projectId, teamId)}/${memberId}/supervisor`, dto);
  }

  removeSupervisor(projectId: number, teamId: number, memberId: number): Observable<void> {
    return this.http.delete<void>(`${this.url(projectId, teamId)}/${memberId}/supervisor`);
  }
}