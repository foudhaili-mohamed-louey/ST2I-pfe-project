export interface CreateProjectRequestDTO {
  name: string;         
  description?: string;
  startDate?: string;     
  endDate?: string;
  budget?: number;        
  clientName?: string;
}