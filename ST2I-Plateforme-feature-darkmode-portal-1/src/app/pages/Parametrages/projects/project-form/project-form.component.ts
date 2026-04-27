import { Component, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { DatePickerModule } from 'primeng/datepicker';
import { StepperModule } from 'primeng/stepper';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

import { ProjectService }        from '../services/project.service';
import { DepartmentService }     from '../../departments/services/department.service';
import { DepartmentUserService } from '../../departments/services/department-user.service';
import { TeamService }           from '../services/team.service';
import { TeamMemberService }     from '../services/team-member.service';
import { ProjectRoleService }    from '../../project-roles/services/project-role.service';

import { CreateProjectRequestDTO }   from '../dtos/project/create-project-request.dto';
import { ProjectResponseDTO }        from '../dtos/project/project-response.dto';
import { DepartmentResponseDTO }     from '../../departments/dtos/department-response.dto';
import { DepartmentUserResponseDTO } from '../../departments/dtos/department-user-response.dto';
import { TeamMemberResponseDTO }     from '../dtos/team/team-member-response.dto';
import { ProjectRoleResponseDTO }    from '../../project-roles/dtos/project-role-response.dto';

@Component({
    selector: 'app-project-form',
    standalone: true,
    templateUrl: './project-form.component.html',
    styleUrls: ['./project-form.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [MessageService],
    imports: [
        CommonModule, FormsModule, RouterModule,
        ButtonModule, InputTextModule, TextareaModule,
        DatePickerModule, StepperModule, ToastModule
    ]
})
export class ProjectFormComponent {

    // ─── STEPPER ───────────────────────────────────────────────────────────────
    activeStep = 0;

    // ─── STEP 1 ────────────────────────────────────────────────────────────────
    projectForm = {
        name:        '',
        description: '',
        startDate:   null as Date | null,
        endDate:     null as Date | null,
        budget:      null as number | null,
        clientName:  ''
    };

    createdProject: ProjectResponseDTO | null = null;
    savingProject = false;

    // ─── STEP 2 ────────────────────────────────────────────────────────────────
    departments:         DepartmentResponseDTO[]                  = [];
    loadingDepts         = false;
    selectedDepartments: DepartmentResponseDTO[]                  = [];
    usersByDepartment:   Map<number, DepartmentUserResponseDTO[]> = new Map();
    loadingUsers:        Set<number>                              = new Set();
    allUsers:            DepartmentUserResponseDTO[]              = [];
    selectedUsers:       DepartmentUserResponseDTO[]              = [];
    assigningDepts       = false;

    // project roles
    projectRoles: ProjectRoleResponseDTO[] = [];
    loadingRoles  = false;
    // keycloakUserId → projectRoleId
    userRoleMap:  Map<string, number | null> = new Map();

    // ─── STEP 3 ────────────────────────────────────────────────────────────────
    teamMembers:   TeamMemberResponseDTO[]    = [];
    buildingTeam   = false;
    // memberId → supervisorMemberId
    supervisorMap: Map<number, number | null> = new Map();

    constructor(
        private router:                Router,
        private projectService:        ProjectService,
        private departmentService:     DepartmentService,
        private departmentUserService: DepartmentUserService,
        private teamService:           TeamService,
        private teamMemberService:     TeamMemberService,
        private projectRoleService:    ProjectRoleService,
        private messageService:        MessageService,
        private cdr:                   ChangeDetectorRef
    ) {}

    // ══════════════════════════════════════════════════════════════════════════
    // STEP 1
    // ══════════════════════════════════════════════════════════════════════════

    step1Valid(): boolean {
        return this.projectForm.name.trim().length > 0 &&
               (this.projectForm.budget === null || this.projectForm.budget >= 0);
    }

    submitStep1(): void {
        if (!this.step1Valid()) {
            this.messageService.add({
                severity: 'warn',
                summary:  'Validation',
                detail:   'Le nom du projet est obligatoire.'
            });
            return;
        }

        this.savingProject = true;

        const dto: CreateProjectRequestDTO = {
            name:        this.projectForm.name.trim(),
            description: this.projectForm.description.trim() || undefined,
            startDate:   this.toISODate(this.projectForm.startDate),
            endDate:     this.toISODate(this.projectForm.endDate),
            budget:      this.projectForm.budget ?? undefined,
            clientName:  this.projectForm.clientName.trim() || undefined
        };

        this.projectService.createProject(dto).subscribe({
            next: (project) => {
                this.createdProject = project;
                this.savingProject  = false;
                this.loadOperationalDepartments();
                this.loadProjectRoles();
                this.activeStep = 1;
                this.cdr.markForCheck();
            },
            error: (err) => {
                this.savingProject = false;
                this.showError(err);
            }
        });
    }

    // ══════════════════════════════════════════════════════════════════════════
    // STEP 2
    // ══════════════════════════════════════════════════════════════════════════

    private loadOperationalDepartments(): void {
        this.loadingDepts = true;
        this.departmentService.getActiveOperationalDepartments().subscribe({
            next: (depts) => {
                this.departments  = depts;
                this.loadingDepts = false;
                this.cdr.markForCheck();
            },
            error: () => {
                this.loadingDepts = false;
                this.messageService.add({
                    severity: 'error',
                    summary:  'Erreur',
                    detail:   'Impossible de charger les départements.'
                });
                this.cdr.markForCheck();
            }
        });
    }

    private loadProjectRoles(): void {
        this.loadingRoles = true;
        this.projectRoleService.getAll().subscribe({
            next: (roles) => {
                this.projectRoles = roles;
                this.loadingRoles = false;
                this.cdr.markForCheck();
            },
            error: () => {
                this.loadingRoles = false;
                this.cdr.markForCheck();
            }
        });
    }

    onDepartmentToggle(dept: DepartmentResponseDTO): void {
        const index = this.selectedDepartments.findIndex(d => d.id === dept.id);
        if (index === -1) {
            this.selectedDepartments.push(dept);
            this.fetchUsersForDepartment(dept.id);
        } else {
            this.selectedDepartments.splice(index, 1);
            this.usersByDepartment.delete(dept.id);
            this.rebuildUserList();
        }
        this.cdr.markForCheck();
    }

    private fetchUsersForDepartment(deptId: number): void {
        this.loadingUsers.add(deptId);
        this.departmentUserService.getUsersByDepartment(deptId).subscribe({
            next: (users) => {
                this.usersByDepartment.set(deptId, users);
                this.loadingUsers.delete(deptId);
                this.rebuildUserList();
                this.cdr.markForCheck();
            },
            error: () => {
                this.loadingUsers.delete(deptId);
                this.cdr.markForCheck();
            }
        });
    }

    private rebuildUserList(): void {
        const all: DepartmentUserResponseDTO[] = [];
        this.selectedDepartments.forEach(d => {
            all.push(...(this.usersByDepartment.get(d.id) ?? []));
        });
        this.allUsers      = all;
        // drop deselected users
        this.selectedUsers = this.selectedUsers.filter(su =>
            all.some(u => u.keycloakUserId === su.keycloakUserId)
        );
        // drop roles for removed users
        [...this.userRoleMap.keys()].forEach(uid => {
            if (!all.some(u => u.keycloakUserId === uid)) {
                this.userRoleMap.delete(uid);
            }
        });
    }

    isDepartmentSelected(dept: DepartmentResponseDTO): boolean {
        return this.selectedDepartments.some(d => d.id === dept.id);
    }

    isUserSelected(user: DepartmentUserResponseDTO): boolean {
        return this.selectedUsers.some(u => u.keycloakUserId === user.keycloakUserId);
    }

    toggleUserSelection(user: DepartmentUserResponseDTO): void {
        const index = this.selectedUsers.findIndex(u => u.keycloakUserId === user.keycloakUserId);
        if (index === -1) {
            this.selectedUsers.push(user);
            this.userRoleMap.set(user.keycloakUserId, null);
        } else {
            this.selectedUsers.splice(index, 1);
            this.userRoleMap.delete(user.keycloakUserId);
        }
        this.cdr.markForCheck();
    }

    getUserRole(userId: string): number | null {
        return this.userRoleMap.get(userId) ?? null;
    }

    setUserRole(userId: string, roleId: number | null): void {
        this.userRoleMap.set(userId, roleId);
        this.cdr.markForCheck();
    }

    // valid when: ≥1 dept, ≥1 user, every selected user has a role chosen
    step2Valid(): boolean {
        if (this.selectedDepartments.length === 0 || this.selectedUsers.length === 0) return false;
        return this.selectedUsers.every(u =>
            this.userRoleMap.get(u.keycloakUserId) !== null
        );
    }

    submitStep2(): void {
        if (!this.step2Valid() || !this.createdProject) return;

        this.assigningDepts    = true;
        const projectId        = this.createdProject.id;
        const deptIds          = this.selectedDepartments.map(d => d.id);
        let   completedDepts   = 0;

        deptIds.forEach(deptId => {
            this.projectService.assignDepartment(projectId, { departmentId: deptId }).subscribe({
                next: () => {
                    completedDepts++;
                    if (completedDepts === deptIds.length) {
                        this.createTeamWithMembers(projectId);
                    }
                },
                error: (err) => {
                    this.assigningDepts = false;
                    this.showError(err);
                }
            });
        });
    }

    private createTeamWithMembers(projectId: number): void {
        this.teamService.createTeam(projectId, {
            name:        `Équipe — ${this.createdProject!.name}`,
            description: undefined
        }).subscribe({
            next: (team) => {
                const users = [...this.selectedUsers];
                let   added = 0;

                users.forEach(user => {
                    const projectRoleId = this.userRoleMap.get(user.keycloakUserId)!;

                    this.teamMemberService.addMember(projectId, team.id, {
                        userId: user.keycloakUserId,
                        projectRoleId
                    }).subscribe({
                        next: (member) => {
                            this.teamMembers.push(member);
                            added++;
                            if (added === users.length) {
                                this.assigningDepts = false;
                                this.activeStep     = 2;
                                this.teamMembers.forEach(m => this.supervisorMap.set(m.id, null));
                                this.cdr.markForCheck();
                            }
                        },
                        error: (err) => {
                            this.assigningDepts = false;
                            this.showError(err);
                        }
                    });
                });
            },
            error: (err) => {
                this.assigningDepts = false;
                this.showError(err);
            }
        });
    }

    // ══════════════════════════════════════════════════════════════════════════
    // STEP 3
    // ══════════════════════════════════════════════════════════════════════════

    getSupervisorId(memberId: number): number | null {
        return this.supervisorMap.get(memberId) ?? null;
    }

    setSupervisor(memberId: number, supervisorMemberId: number | null): void {
        this.supervisorMap.set(memberId, supervisorMemberId);
        this.cdr.markForCheck();
    }

    supervisorOptions(memberId: number): TeamMemberResponseDTO[] {
        return this.teamMembers.filter(m => m.id !== memberId);
    }

    getMemberLabel(member: TeamMemberResponseDTO): string {
        const user = this.selectedUsers.find(u => u.keycloakUserId === member.userId);
        return user ? user.keycloakUserId : member.userId;
    }

    submitStep3(): void {
        if (!this.createdProject) return;
        this.buildingTeam = true;

        const projectId   = this.createdProject.id;
        const teamId      = this.teamMembers[0]?.teamId;
        const assignments = [...this.supervisorMap.entries()]
            .filter(([, supId]) => supId !== null) as [number, number][];

        if (assignments.length === 0) {
            this.buildingTeam = false;
            this.messageService.add({
                severity: 'success',
                summary:  'Succès',
                detail:   'Projet créé avec succès !'
            });
            setTimeout(() =>
                this.router.navigate(['/Parametrages/projects', projectId, 'details']), 1200);
            return;
        }

        let done = 0;
        assignments.forEach(([memberId, supervisorMemberId]) => {
            this.teamMemberService.assignSupervisor(
                projectId, teamId, memberId, { supervisorMemberId }
            ).subscribe({
                next: () => {
                    done++;
                    if (done === assignments.length) {
                        this.buildingTeam = false;
                        this.messageService.add({
                            severity: 'success',
                            summary:  'Succès',
                            detail:   'Projet créé avec succès !'
                        });
                        setTimeout(() =>
                            this.router.navigate(['/Parametrages/projects', projectId, 'details']), 1200);
                        this.cdr.markForCheck();
                    }
                },
                error: (err) => {
                    this.buildingTeam = false;
                    this.showError(err);
                }
            });
        });
    }

    // ══════════════════════════════════════════════════════════════════════════
    // HELPERS
    // ══════════════════════════════════════════════════════════════════════════

    cancel(): void {
        this.router.navigate(['/Parametrages/projects']);
    }

    private toISODate(date: Date | null): string | undefined {
        if (!date) return undefined;
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }

    private showError(err: any): void {
        const detail = err?.error?.message ?? 'Une erreur est survenue.';
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail });
        this.cdr.markForCheck();
    }
}