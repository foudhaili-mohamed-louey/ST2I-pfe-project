import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

import { TableModule } from 'primeng/table';
import { Button } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';
import { TagModule } from 'primeng/tag';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

import { ProjectService } from '../services/project.service';
import { ProjectResponseDTO } from '../dtos/project/project-response.dto';
import { ProjectStatus } from '../dtos/project/project-status.enum';

@Component({
    selector: 'app-project-list',
    standalone: true,
    templateUrl: './project-list.component.html',
    styleUrls: ['./project-list.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [ConfirmationService, MessageService],
    imports: [
        CommonModule, FormsModule, RouterModule,
        TableModule, Button, InputText, TooltipModule,
        TagModule, ConfirmDialogModule, ToastModule
    ]
})
export class ProjectListComponent implements OnInit {

    rows: ProjectResponseDTO[] = [];
    allRows: ProjectResponseDTO[] = [];
    loading = false;

    // expose enum to template
    ProjectStatus = ProjectStatus;

    filters = {
        name: '',
        clientName: '',
        status: '' as '' | ProjectStatus
    };

    constructor(
        private service: ProjectService,
        private router: Router,
        private cdr: ChangeDetectorRef,
        private confirmationService: ConfirmationService,
        private messageService: MessageService
    ) {}

    ngOnInit(): void {
        this.loadAll();
    }

    loadAll(): void {
        this.loading = true;
        this.service.getAllProjects().subscribe({
            next: (data) => {
                this.allRows = data;
                this.rows = data;
                this.loading = false;
                this.cdr.markForCheck();
            },
            error: () => {
                this.loading = false;
                this.messageService.add({ severity: 'error', summary: 'Erreur', detail: 'Impossible de charger les projets.' });
                this.cdr.markForCheck();
            }
        });
    }

    search(): void {
        let filtered = [...this.allRows];
        if (this.filters.name)
            filtered = filtered.filter(p => p.name.toLowerCase().includes(this.filters.name.toLowerCase()));
        if (this.filters.clientName)
            filtered = filtered.filter(p => p.clientName?.toLowerCase().includes(this.filters.clientName.toLowerCase()));
        if (this.filters.status !== '')
            filtered = filtered.filter(p => p.status === this.filters.status);
        this.rows = filtered;
        this.cdr.markForCheck();
    }

    reset(): void {
        this.filters = { name: '', clientName: '', status: '' };
        this.rows = [...this.allRows];
        this.cdr.markForCheck();
    }

    add(): void {
        this.router.navigate(['Parametrages/projects/new']);
    }

    details(p: ProjectResponseDTO): void {
        this.router.navigate(['Parametrages/projects', p.id, 'details']);
    }

    edit(p: ProjectResponseDTO): void {
        this.router.navigate(['Parametrages/projects', p.id, 'edit']);
    }

    // ─── LIFECYCLE ACTIONS ──────────────────────────────────────────────────────

    moveToReady(p: ProjectResponseDTO): void {
        this.confirmationService.confirm({
            message: `Marquer le projet <strong>${p.name}</strong> comme Prêt ?`,
            header: 'Confirmer',
            icon: 'pi pi-check-circle',
            accept: () => {
                this.service.moveToReady(p.id).subscribe({
                    next: (updated) => this.refreshRow(updated),
                    error: (err) => this.showError(err)
                });
            }
        });
    }

    startProject(p: ProjectResponseDTO): void {
        this.confirmationService.confirm({
            message: `Démarrer le projet <strong>${p.name}</strong> ?`,
            header: 'Confirmer',
            icon: 'pi pi-play',
            accept: () => {
                this.service.startProject(p.id).subscribe({
                    next: (updated) => this.refreshRow(updated),
                    error: (err) => this.showError(err)
                });
            }
        });
    }

    endProject(p: ProjectResponseDTO): void {
        this.confirmationService.confirm({
            message: `Terminer définitivement le projet <strong>${p.name}</strong> ? Cette action est irréversible.`,
            header: 'Attention',
            icon: 'pi pi-exclamation-triangle',
            acceptButtonStyleClass: 'p-button-danger',
            accept: () => {
                this.service.endProject(p.id).subscribe({
                    next: (updated) => this.refreshRow(updated),
                    error: (err) => this.showError(err)
                });
            }
        });
    }

    // ─── HELPERS ────────────────────────────────────────────────────────────────

    /** Replace the updated project in both arrays without a full reload */
    private refreshRow(updated: ProjectResponseDTO): void {
        this.allRows = this.allRows.map(p => p.id === updated.id ? updated : p);
        this.rows    = this.rows.map(p => p.id === updated.id ? updated : p);
        this.messageService.add({ severity: 'success', summary: 'Succès', detail: `Statut mis à jour : ${updated.status}` });
        this.cdr.markForCheck();
    }

    private showError(err: any): void {
        const detail = err?.error?.message ?? 'Une erreur est survenue.';
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail });
        this.cdr.markForCheck();
    }

    // ─── STATUS HELPERS ─────────────────────────────────────────────────────────

    statusSeverity(status: ProjectStatus): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' {
    switch (status) {
        case ProjectStatus.DRAFT:   return 'secondary';
        case ProjectStatus.READY:   return 'info';
        case ProjectStatus.RUNNING: return 'success';
        case ProjectStatus.ENDED:   return 'danger';
    }
}

    statusLabel(status: ProjectStatus): string {
        switch (status) {
            case ProjectStatus.DRAFT:   return 'Brouillon';
            case ProjectStatus.READY:   return 'Prêt';
            case ProjectStatus.RUNNING: return 'En cours';
            case ProjectStatus.ENDED:   return 'Terminé';
        }
    }

    /** Disable edit for ENDED projects */
    canEdit(p: ProjectResponseDTO): boolean {
        return p.status !== ProjectStatus.ENDED;
    }

    export(): void {
        const headers = ['ID', 'Nom', 'Client', 'Statut', 'Début', 'Fin'];
        const csvRows = this.rows.map(p => [
            p.id, p.name, p.clientName ?? '', p.status, p.startDate ?? '', p.endDate ?? ''
        ].join(','));
        const csv = [headers.join(','), ...csvRows].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = 'projects.csv'; a.click();
        URL.revokeObjectURL(url);
    }
}