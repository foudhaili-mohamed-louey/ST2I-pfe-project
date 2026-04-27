import { DepartmentType } from './department-type.enum';

export interface DepartmentResponseDTO {
  id: number;
  name: string;
  code: string;
  type: DepartmentType;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}