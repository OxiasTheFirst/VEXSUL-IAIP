export interface UserProfileResponse {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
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
  company?: {
    id: string;
    name: string;
    code: string;
    logoUrl: string | null;
  };
  site?: {
    id: string;
    name: string;
    code: string;
  } | null;
  permissions: string[];
}

export interface AuthSessionResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: "Bearer";
  expiresIn: number;
  user: UserProfileResponse;
}

export interface AuthRefreshResponse {
  accessToken: string;
  refreshToken?: string;
  tokenType: "Bearer";
  expiresIn: number;
}
