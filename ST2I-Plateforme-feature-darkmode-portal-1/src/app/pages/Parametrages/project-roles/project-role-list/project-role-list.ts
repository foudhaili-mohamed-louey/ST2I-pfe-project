import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { ConfirmationService, MessageService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';
import { ButtonModule } from 'primeng/button';

import { ProjectRoleService } from '../services/project-role.service';
import { ProjectRoleResponseDTO } from '../dtos/project-role-response.dto';

@Component({
  selector: 'app-project-role-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ConfirmDialogModule,
    ToastModule,
    ButtonModule
  ],
  templateUrl: './project-role-list.html',
  styleUrls: ['./project-role-list.scss'],
  providers: [ConfirmationService, MessageService]
})
export class ProjectRoleListComponent implements OnInit {

  roles: ProjectRoleResponseDTO[] = [];
  filteredRoles: ProjectRoleResponseDTO[] = [];
  searchTerm = '';
  loading = true;

  constructor(
    private projectRoleService: ProjectRoleService,
    private router: Router,
    private confirmationService: ConfirmationService,
    private messageService: MessageService,
    private cd: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadRoles();
  }

  loadRoles(): void {
    this.loading = true;
    this.projectRoleService.getAll().subscribe({
      next: (data) => {
        this.roles = data;
        this.filteredRoles = data;
        this.loading = false;
        this.cd.detectChanges();
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: 'Impossible de charger les rôles.'
        });
        this.loading = false;
        this.cd.detectChanges();
      }
    });
  }

  searchByName(): void {
    const term = this.searchTerm.trim().toLowerCase();
    this.filteredRoles = term
      ? this.roles.filter(r => r.name.toLowerCase().includes(term))
      : [...this.roles];
    this.cd.detectChanges();
  }

  goToCreate(): void {
    this.router.navigate(['Parametrages/project-roles/new']);
  }

  goToDetails(id: number): void {
    this.router.navigate(['Parametrages/project-roles', id, 'details']);
  }

  goToEdit(id: number): void {
    this.router.navigate(['Parametrages/project-roles', id, 'edit']);
  }

  deleteRole(id: number): void {
    const role = this.roles.find(r => r.id === id);
    if (!role) return;

    this.confirmationService.confirm({
      header: 'Confirmer la suppression',
      message: `Voulez-vous vraiment supprimer le rôle "<strong>${role.name}</strong>" ?<br><br>
                <span class="confirm-warning">
                  <i class="pi pi-exclamation-triangle"></i>
                  Cette action est irréversible.
                </span>`,
      icon: 'pi pi-trash',
      acceptLabel: 'Supprimer',
      rejectLabel: 'Annuler',
      acceptButtonStyleClass: 'p-button-danger',
      rejectButtonStyleClass: 'p-button-secondary p-button-outlined',
      accept: () => {
        this.projectRoleService.delete(id).subscribe({
          next: () => {
            this.roles = this.roles.filter(r => r.id !== id);
            this.filteredRoles = this.filteredRoles.filter(r => r.id !== id);
            this.messageService.add({
              severity: 'success',
              summary: 'Supprimé',
              detail: `Rôle "${role.name}" supprimé avec succès.`
            });
            this.cd.detectChanges();
          },
          error: () => {
            this.messageService.add({
              severity: 'error',
              summary: 'Erreur',
              detail: 'Impossible de supprimer ce rôle.'
            });
            this.cd.detectChanges();
          }
        });
      }
    });
  }
}