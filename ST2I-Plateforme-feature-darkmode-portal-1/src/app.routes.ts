import { Routes } from '@angular/router';
import { AppLayout } from './app/layout/component/app.layout';
import { Dashboard } from './app/pages/dashboard/dashboard';
import { Documentation } from './app/pages/documentation/documentation';
import { Landing } from './app/pages/landing/landing';
import { Notfound } from './app/pages/notfound/notfound';

export const appRoutes: Routes = [
    {
        path: '',
        component: AppLayout,
        children: [
            { path: '', component: Dashboard },

            // ================= DEPARTMENTS =================
            { path: 'Parametrages/departments', loadComponent: () => import('./app/pages/Parametrages/departments/list/department-list.component').then((m) => m.DepartmentListComponent) },
            { path: 'Parametrages/departments/new', loadComponent: () => import('./app/pages/Parametrages/departments/form/department-form.component').then((m) => m.DepartmentFormComponent) },
            { path: 'Parametrages/departments/:id/details', loadComponent: () => import('./app/pages/Parametrages/departments/details/department-details.component').then((m) => m.DepartmentDetailsComponent) },
            { path: 'Parametrages/departments/:id/edit', loadComponent: () => import('./app/pages/Parametrages/departments/edit/edit').then((m) => m.DepartmentEditComponent) },

            // ================= USERS =================
            { path: 'administration/users', loadComponent: () => import('./app/pages/administration/users/users-list/users-list.component').then((m) => m.UsersListComponent) },
            { path: 'administration/users/new', loadComponent: () => import('./app/pages/administration/users/user-form/user-form.component').then((m) => m.UserFormComponent) },
            { path: 'administration/users/:id/edit', loadComponent: () => import('./app/pages/administration/users/user-edit/user-edit').then((m) => m.UserEditComponent) },
            { path: 'administration/users/:id/details', loadComponent: () => import('./app/pages/administration/users/user-details/user-details.component').then((m) => m.UserDetailsComponent) },

            // ================= ROLES =================
            { path: 'administration/roles', loadComponent: () => import('./app/pages/administration/roles/roles-list/roles-list').then((m) => m.RolesListComponent) },
            { path: 'administration/roles/new', loadComponent: () => import('./app/pages/administration/roles/roles-form/roles-form').then((m) => m.RolesFormComponent) },
            { path: 'administration/roles/:name/edit', loadComponent: () => import('./app/pages/administration/roles/roles-edit/roles-edit').then((m) => m.RolesEditComponent) },
            { path: 'administration/roles/:name/details', loadComponent: () => import('./app/pages/administration/roles/role-details/role-details').then((m) => m.RolesDetailsComponent) },
            { path: 'administration/roles/:id/permissions', loadComponent: () => import('./app/pages/administration/roles/roles-permissions-management/roles-permissions-management').then((m) => m.RolesPermissionsManagementComponent) },

            // ================= MODULES =================
            { path: 'Parametrages/modules', loadComponent: () => import('./app/pages/Parametrages/modules/modules-list/modules-list').then((m) => m.ModulesListComponent) },
            { path: 'Parametrages/modules/new', loadComponent: () => import('./app/pages/Parametrages/modules/modules-form/modules-form').then((m) => m.ModulesFormComponent) },
            { path: 'Parametrages/modules/:id/edit', loadComponent: () => import('./app/pages/Parametrages/modules/modules-edit/modules-edit').then((m) => m.ModulesEditComponent) },
            { path: 'Parametrages/modules/:id/details', loadComponent: () => import('./app/pages/Parametrages/modules/modules-details/modules-details').then((m) => m.ModulesDetailsComponent) },

            // ================= TRACABILITY =================
            { path: 'administration/tracability', loadComponent: () => import('./app/pages/administration/tracability/traceability/traceability').then((m) => m.TraceLogListComponent) },

            // ================= PROJECTS =================
            { path: 'Parametrages/projects', loadComponent: () => import('./app/pages/Parametrages/projects/project-list/project-list.component').then((m) => m.ProjectListComponent) },
            { path: 'Parametrages/projects/new', loadComponent: () => import('./app/pages/Parametrages/projects/project-form/project-form.component').then((m) => m.ProjectFormComponent) },
            { path: 'Parametrages/projects/:id/edit', loadComponent: () => import('./app/pages/Parametrages/projects/project-edit/project-edit.component').then((m) => m.ProjectEditComponent) },
            { path: 'Parametrages/projects/:id/details', loadComponent: () => import('./app/pages/Parametrages/projects/project-details/project-details.component').then((m) => m.ProjectDetailsComponent) },

            // ================= PROJECT ROLES =================
            { path: 'Parametrages/project-roles', loadComponent: () => import('./app/pages/Parametrages/project-roles/project-role-list/project-role-list').then((m) => m.ProjectRoleListComponent) },
            { path: 'Parametrages/project-roles/new', loadComponent: () => import('./app/pages/Parametrages/project-roles/project-role-form/project-role-form').then((m) => m.ProjectRoleFormComponent) },
            { path: 'Parametrages/project-roles/:id/edit', loadComponent: () => import('./app/pages/Parametrages/project-roles/project-role-edit/project-role-edit').then((m) => m.ProjectRoleEditComponent) },
            { path: 'Parametrages/project-roles/:id/details', loadComponent: () => import('./app/pages/Parametrages/project-roles/project-role-details/project-role-details').then((m) => m.ProjectRoleDetailsComponent) },

            { path: 'uikit', loadChildren: () => import('./app/pages/uikit/uikit.routes') },
            { path: 'documentation', component: Documentation },
            { path: 'pages', loadChildren: () => import('./app/pages/pages.routes') }
        ]
    },
    { path: 'landing', component: Landing },
    { path: 'notfound', component: Notfound },
    { path: 'portal', loadComponent: () => import('./app/pages/portal/portal.component').then((m) => m.PortalComponent) },
    { path: 'auth', loadChildren: () => import('./app/pages/auth/auth.routes') },
    { path: '**', redirectTo: '/notfound' }
];