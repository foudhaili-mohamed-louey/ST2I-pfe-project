import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

import { DepartmentService } from '../services/department.service';
import { DepartmentResponseDTO } from '../dtos/department-response.dto';
import { DepartmentType } from '../dtos/department-type';

import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-department-list',
  standalone: true,
  templateUrl: './department-list.component.html',
  styleUrls: ['./department-list.component.scss'],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    ToastModule,
    TooltipModule
  ],
  providers: [MessageService]
})
export class DepartmentListComponent implements OnInit {

  rows: DepartmentResponseDTO[] = [];
  loading = false;

  filters = {
    name: '',
    code: '',
    location: '',
    status: '',
    type: '' as DepartmentType | ''
  };

  constructor(
    private departmentService: DepartmentService,
    private router: Router,
    private cd: ChangeDetectorRef,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.loadAll();
  }

  // ===== LOAD ALL =====
  loadAll(): void {
    this.loading = true;
    this.cd.detectChanges();

    this.departmentService.getAll().subscribe({
      next: (data) => {
        this.rows = data;
        this.loading = false;
        this.cd.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.cd.detectChanges();
      }
    });
  }

  // ===== SEARCH / FILTER =====
  search(): void {
    this.loading = true;
    this.cd.detectChanges();

    // Priority: name → code → type+status combos → status alone → type alone → all
    if (this.filters.name) {
      this.departmentService.searchByName(this.filters.name).subscribe({
        next: (data) => this.applyResultWithFilters(data),
        error: () => this.handleError()
      });

    } else if (this.filters.code) {
      this.departmentService.getByCode(this.filters.code).subscribe({
        next: (data) => this.applyResultWithFilters([data]),
        error: () => this.handleError()
      });

    } else if (this.filters.type === 'OPERATIONAL' && this.filters.status === 'active') {
      this.departmentService.getActiveOperationalDepartments().subscribe({
        next: (data) => this.applyResult(data),
        error: () => this.handleError()
      });

    } else if (this.filters.type === 'OPERATIONAL') {
      this.departmentService.getOperationalDepartments().subscribe({
        next: (data) => this.applyResultWithFilters(data),
        error: () => this.handleError()
      });

    } else if (this.filters.status === 'active') {
      this.departmentService.getActiveDepartments().subscribe({
        next: (data) => this.applyResultWithFilters(data),
        error: () => this.handleError()
      });

    } else {
      // load all then apply client-side filters (inactive, support, combos)
      this.departmentService.getAll().subscribe({
        next: (data) => this.applyResultWithFilters(data),
        error: () => this.handleError()
      });
    }
  }

  // applies status + type filters client-side after a fetch
  private applyResultWithFilters(data: DepartmentResponseDTO[]): void {
    let filtered = data;

    if (this.filters.status === 'active') {
      filtered = filtered.filter(d => d.active);
    } else if (this.filters.status === 'inactive') {
      filtered = filtered.filter(d => !d.active);
    }

    if (this.filters.type) {
      filtered = filtered.filter(d => d.type === this.filters.type);
    }

    this.applyResult(filtered);
  }

  private applyResult(data: DepartmentResponseDTO[]): void {
    this.rows = data;
    this.loading = false;
    this.cd.detectChanges();
  }

  private handleError(): void {
    this.loading = false;
    this.messageService.add({
      severity: 'error',
      summary: 'Erreur',
      detail: 'Une erreur est survenue lors du chargement'
    });
    this.cd.detectChanges();
  }

  // ===== RESET =====
  reset(): void {
    this.filters = { name: '', code: '', location: '', status: '', type: '' };
    this.loadAll();
  }

  // ===== NAVIGATE =====
  add(): void {
    this.router.navigate(['Parametrages/departments/new']);
  }

  details(d: DepartmentResponseDTO): void {
    this.router.navigate(['Parametrages/departments', d.id, 'details']);
  }

  edit(d: DepartmentResponseDTO): void {
    this.router.navigate(['Parametrages/departments', d.id, 'edit']);
  }

  // delete() intentionally removed — departments cannot be deleted (business rule)

  // ===== TOGGLE ACTIVE / DEACTIVATE =====
  toggleActive(d: DepartmentResponseDTO): void {
    const action$ = d.active
      ? this.departmentService.deactivateDepartment(d.id)
      : this.departmentService.activateDepartment(d.id);

    action$.subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Succès',
          detail: `Département "${d.name}" ${d.active ? 'désactivé' : 'activé'}`
        });
        this.loadAll();
      },
      error: (err) => {
        const message = err?.error?.message || 'Erreur lors de la mise à jour';
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: message
        });
        this.cd.detectChanges();
      }
    });
  }

  // ===== EXPORT CSV =====
  export(): void {
    const header = ['ID', 'Nom', 'Code', 'Type', 'Description', 'Localisation', 'Téléphone', 'Email', 'Statut'];
    const csvRows = this.rows.map(d => [
      d.id,
      d.name,
      d.code,
      d.type === 'OPERATIONAL' ? 'Opérationnel' : 'Support',
      d.description || '',
      d.location || '',
      d.phoneNumber || '',
      d.email || '',
      d.active ? 'Actif' : 'Inactif'
    ].join(','));

    const csv = [header.join(','), ...csvRows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'departments.csv';
    a.click();
    URL.revokeObjectURL(url);
  }
}