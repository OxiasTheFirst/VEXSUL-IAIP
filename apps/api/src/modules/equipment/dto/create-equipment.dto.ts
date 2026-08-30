export class CreateEquipmentDto {
  assetCode!: string;
  serialNumber!: string;
  manufacturer!: string;
  model!: string;
  categoryId!: string;
  companyId?: string;
  siteId?: string;
  branchId?: string; // alias for siteId
  manufactureYear?: number;
  purchaseDate?: string;
  installationDate?: string;
  warrantyExpiry?: string;
  currentLocation?: string;
  notes?: string;
  imageUrl?: string;
}
