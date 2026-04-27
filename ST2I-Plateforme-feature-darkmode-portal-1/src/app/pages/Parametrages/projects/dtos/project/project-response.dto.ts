import { ProjectStatus } from './project-status.enum';
import { ProjectDepartmentDTO } from '../project-department/project-department.dto';

export interface ProjectResponseDTO {
  id: number;                       
  name: string;
  description?: string;
  status: ProjectStatus;
  startDate?: string;                 
  endDate?: string;
  budget?: number;           
  clientName?: string;
  departments: ProjectDepartmentDTO[];
  createdAt: string;                 
  updatedAt: string;
}