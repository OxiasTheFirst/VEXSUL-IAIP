export interface PermissionResponse {
  id: string;
  module: string;
  action: string;
  name: string;
  description: string | null;
}

export interface RoleResponse {
  id: string;
  name: string;
  description: string | null;
  isSystem: boolean;
  createdAt: Date | string;
  permissions?: PermissionResponse[];
}
