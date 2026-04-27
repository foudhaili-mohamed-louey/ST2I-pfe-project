import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';

import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';

import { ProjectRoleService } from '../services/project-role.service';
import { ProjectRoleRequestDTO } from '../dtos/project-role-request.dto';

@Component({
  selector: 'app-project-role-edit',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, InputTextModule, ToastModule],
  templateUrl: './project-role-edit.html',
  styleUrls: ['./project-role-edit.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [MessageService]
})
export class ProjectRoleEditComponent implements OnInit {

  roleId!: number;
  loading = true;
  saving = false;

  form: ProjectRoleRequestDTO = {
    name: '',
    description: ''
  };

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private projectRoleService: ProjectRoleService,
    private messageService: MessageService,
    private cd: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.roleId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadRole();
  }

  private loadRole(): void {
    this.loading = true;
    this.projectRoleService.getById(this.roleId).subscribe({
      next: (role) => {
        this.form = {
          name: role.name,
          description: role.description ?? ''
        };
        this.loading = false;
        this.cd.markForCheck();
      },
      error: () => {
        this.loading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: 'Impossible de charger le rôle.'
        });
        this.cd.markForCheck();
      }
    });
  }

  save(formRef: NgForm): void {
    if (formRef.invalid) return;

    this.saving = true;
    this.cd.markForCheck();

    this.projectRoleService.update(this.roleId, this.form).subscribe({
      next: () => {
        this.saving = false;
        this.back();
      },
      error: (err) => {
        this.saving = false;
        const detail = err?.error?.message ?? 'Erreur lors de la mise à jour du rôle.';
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail });
        this.cd.markForCheck();
      }
    });
  }

  back(): void {
    this.router.navigate(['Parametrages/project-roles']);
  }
}