export interface TeamMemberResponseDTO {
  id: number;
  teamId: number;
  userId: string;              
  supervisorId?: number;        
  supervisorUserId?: string;
  projectRoleId: number;
  projectRoleName: string;
  joinedAt: string;
}