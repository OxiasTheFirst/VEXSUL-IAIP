export class CreateUserDto {
  email!: string;
  firstName!: string;
  lastName!: string;
  roleId?: string;
  role?: string; // Role name fallback (e.g., "technician", "operator", "manager")
  siteId?: string;
  branch?: string; // Alias for siteId
  companyId?: string;
  employeeNumber?: string;
  phone?: string;
  jobTitle?: string;
  department?: string;
  password?: string;
}
