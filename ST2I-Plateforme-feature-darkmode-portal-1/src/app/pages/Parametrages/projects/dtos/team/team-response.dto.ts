import { TeamMemberResponseDTO } from './team-member-response.dto';

export interface TeamResponseDTO {
  id: number;
  projectId: number;
  name: string;
  description?: string;
  members: TeamMemberResponseDTO[];
  createdAt: string;
}