import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';

import { Button } from 'primeng/button';
import { InputText } from 'primeng/inputtext';

import { ProjectService } from '../services/project.service';
import { UpdateProjectRequestDTO } from '../dtos/project/update-project-request.dto';

@Component({
    selector: 'app-project-edit',
    standalone: true,
    templateUrl: './project-edit.component.html',
    styleUrls: ['./project-edit.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule, FormsModule, RouterModule, Button, InputText]
})
export class ProjectEditComponent implements OnInit {
    id!: number;

    form: UpdateProjectRequestDTO = {
        name: '',
        description: '',
        startDate: '',
        endDate: '',
        budget: undefined,
        clientName: ''
    };

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private service: ProjectService,
        private cdr: ChangeDetectorRef
    ) {}

    ngOnInit(): void {
        this.id = Number(this.route.snapshot.paramMap.get('id'));
        this.service.getProjectById(this.id).subscribe({
            next: (p) => {
                this.form = {
                    name: p.name,
                    description: p.description ?? '',
                    startDate: p.startDate ?? '',
                    endDate: p.endDate ?? '',
                    budget: p.budget,
                    clientName: p.clientName ?? ''
                };
                this.cdr.markForCheck();
            },
            error: (err) => {
                alert(err?.error?.message ?? 'Projet introuvable.');
                this.cdr.markForCheck();
            }
        });
    }

    save() {
        if (!this.form.name?.trim()) {
            alert('Le nom du projet est obligatoire.');
            return;
        }
        if (this.form.startDate && this.form.endDate && this.form.endDate <= this.form.startDate) {
            alert('La date de fin doit être après la date de début.');
            return;
        }
        if (this.form.budget !== undefined && this.form.budget < 0) {
            alert('Le budget doit être positif ou nul.');
            return;
        }

        this.service.updateProject(this.id, this.form).subscribe({
            next: () => this.back(),
            error: (err) => {
                alert(err?.error?.message ?? 'Erreur lors de la mise à jour.');
                this.cdr.markForCheck();
            }
        });
    }

    back() {
        this.router.navigate(['/Parametrages/projects']);
    }
}