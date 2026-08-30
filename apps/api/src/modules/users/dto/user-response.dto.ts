export interface UserListItemResponse {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  name: string;
  employeeNumber: string | null;
  phone: string | null;
  jobTitle: string | null;
  department: string | null;
  avatarUrl: string | null;
  status: string;
  companyId: string;
  siteId: string | null;
  roleId: string;
  role: {
    id: string;
    name: string;
    description: string | null;
    isSystem: boolean;
  };
  site?: {
    id: string;
    name: string;
    code: string;
  } | null;
  lastLogin: Date | string | null;
  createdAt: Date | string;
}
