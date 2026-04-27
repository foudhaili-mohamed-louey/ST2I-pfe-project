import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Button } from 'primeng/button';

import { ProjectService } from '../services/project.service';
import { ProjectResponseDTO } from '../dtos/project/project-response.dto';

@Component({
    selector: 'app-project-details',
    standalone: true,
    templateUrl: './project-details.component.html',
    styleUrls: ['./project-details.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule, Button]
})
export class ProjectDetailsComponent implements OnInit {
    project?: ProjectResponseDTO;

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private service: ProjectService,
        private cdr: ChangeDetectorRef
    ) {}

    ngOnInit(): void {
        const id = Number(this.route.snapshot.paramMap.get('id'));
        this.service.getProjectById(id).subscribe({
            next: (p) => {
                this.project = p;
                this.cdr.markForCheck();
            },
            error: (err) => {
                alert(err?.error?.message ?? 'Projet introuvable.');
                this.cdr.markForCheck();
            }
        });
    }

    moveToReady() {
        this.service.moveToReady(this.project!.id).subscribe({
            next: (p) => { this.project = p; this.cdr.markForCheck(); },
            error: (err) => { alert(err?.error?.message ?? 'Erreur.'); this.cdr.markForCheck(); }
        });
    }

    startProject() {
        this.service.startProject(this.project!.id).subscribe({
            next: (p) => { this.project = p; this.cdr.markForCheck(); },
            error: (err) => { alert(err?.error?.message ?? 'Erreur.'); this.cdr.markForCheck(); }
        });
    }

    endProject() {
        this.service.endProject(this.project!.id).subscribe({
            next: (p) => { this.project = p; this.cdr.markForCheck(); },
            error: (err) => { alert(err?.error?.message ?? 'Erreur.'); this.cdr.markForCheck(); }
        });
    }

    back() {
        this.router.navigate(['/Parametrages/projects']);
    }
}