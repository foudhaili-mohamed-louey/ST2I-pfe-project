import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

import { ButtonModule } from 'primeng/button';

import { ProjectRoleService } from '../services/project-role.service';
import { ProjectRoleResponseDTO } from '../dtos/project-role-response.dto';

@Component({
  selector: 'app-project-role-details',
  standalone: true,
  imports: [CommonModule, ButtonModule],
  templateUrl: './project-role-details.html',
  styleUrls: ['./project-role-details.scss']
})
export class ProjectRoleDetailsComponent implements OnInit {

  role?: ProjectRoleResponseDTO;
  loading = true;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private projectRoleService: ProjectRoleService,
    private cd: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) { this.loading = false; return; }

    this.projectRoleService.getById(Number(id)).subscribe({
      next: (data) => {
        this.role = data;
        this.loading = false;
        this.cd.detectChanges();
      },
      error: () => {
        this.role = undefined;
        this.loading = false;
        this.cd.detectChanges();
      }
    });
  }

  edit(): void {
    this.router.navigate(['Parametrages/project-roles', this.role?.id, 'edit']);
  }

  back(): void {
    this.router.navigate(['Parametrages/project-roles']);
  }
}