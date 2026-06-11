export interface TreeImage {
  id: number;
  fileName: string;
  originalFileName: string;
  contentType?: string;
  fileSize?: number;
  url: string;
  caption?: string;
  createdAt?: string;
}

export interface TreeSpeciesSummary {
  id: number;
  scientificName: string;
  commonName: string;
  myanmarName?: string;
  imageUrl?: string;
  nativeRegion?: string;
  lifespan?: number;
}

export interface TreeOwnerSummary {
  id: number;
  username: string;
  fullName: string;
  email?: string;
  avatarUrl?: string;
}

export interface TreeActivity {
  id: number;
  treeId: number;
  activityType: 'WATERING' | 'PRUNING' | 'FERTILIZING' | 'INSPECTION' | 'PEST_CONTROL' | 'MULCHING' | 'STAKING' | 'TRANSPLANTING' | 'OTHER';
  performedDate: string;
  notes?: string;
  performedBy?: string;
  createdAt?: string;
}

export interface Tree {
  id: number;
  registrationNumber: string;
  speciesId: number;
  speciesName?: string;
  ownerId?: number;
  ownerName?: string;
  treeSpecies?: TreeSpeciesSummary | null;
  owner?: TreeOwnerSummary | null;
  imageUrl?: string;
  images?: TreeImage[];
  latitude: number;
  longitude: number;
  location?: string;
  height?: number;
  diameter?: number;
  canopyWidth?: number;
  soilType?: string;
  sunlightExposure?: string;
  waterFrequency?: string;
  plantedDate: string;
  status: 'PLANTED' | 'GROWING' | 'MATURE' | 'NEEDS_CARE' | 'REMOVED';
  healthStatus: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR' | 'CRITICAL';
  notes?: string;
  lastUpdated?: string;
  createdAt?: string;
  updatedAt?: string;
  activities?: TreeActivity[];
}

export interface TreePage {
  content: Tree[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}
