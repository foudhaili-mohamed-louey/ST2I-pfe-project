import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Router } from '@angular/router';

import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';

import { ProjectRoleService } from '../services/project-role.service';
import { ProjectRoleRequestDTO } from '../dtos/project-role-request.dto';

@Component({
  selector: 'app-project-role-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, InputTextModule, ToastModule],
  templateUrl: './project-role-form.html',
  styleUrls: ['./project-role-form.scss'],
  providers: [MessageService]
})
export class ProjectRoleFormComponent {

  saving = false;

  form: ProjectRoleRequestDTO = {
    name: '',
    description: ''
  };

  constructor(
    private router: Router,
    private projectRoleService: ProjectRoleService,
    private messageService: MessageService
  ) {}

  save(formRef: NgForm): void {
    if (formRef.invalid) return;

    this.saving = true;
    this.projectRoleService.create(this.form).subscribe({
      next: () => {
        this.saving = false;
        this.back();
      },
      error: (err) => {
        this.saving = false;
        const detail = err?.error?.message ?? 'Erreur lors de la création du rôle.';
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail });
      }
    });
  }

  back(): void {
    this.router.navigate(['Parametrages/project-roles']);
  }
}