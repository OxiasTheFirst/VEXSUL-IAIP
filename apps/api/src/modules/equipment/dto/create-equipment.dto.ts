export class CreateEquipmentDto {
  assetCode?: string;
  asset?: string; // alias for assetCode
  serialNumber?: string;
  manufacturer?: string;
  model!: string;
  categoryId?: string;
  category?: string; // alias for categoryId
  companyId?: string;
  siteId?: string;
  branchId?: string; // alias for siteId
  branch?: string; // alias for currentLocation / site
  assignee?: string; // alias for notes/operator
  manufactureYear?: number;
  purchaseDate?: string;
  installationDate?: string;
  warrantyExpiry?: string;
  currentLocation?: string;
  notes?: string;
  imageUrl?: string;
}

