export const ROLE = {
  SCRUM_MASTER: 'Scrum master',
  DEVELOPER: 'Developer',
  FRONTEND_DEVELOPER: 'Frontend Developer',
  BACKEND_DEVELOPER: 'Backend Developer',
  DESIGNER: 'Designer',
  QA_ENGINEER: 'QA Engineer',
  PRODUCT_OWNER: 'Product Owner',
  STAKEHOLDER: 'Stakeholder',
  TESTER: 'Tester',
} as const;

export type Role = (typeof ROLE)[keyof typeof ROLE];

export interface IUser {
  id?: number;
  name?: string;
  role?: Role;
  avatarUrl?: string;
  socketId?: string;
}
