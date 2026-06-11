export interface Species {
  id: number;
  name: string;
  scientificName?: string;
  myanmarName?: string;
  nativeRegion?: string;
  description?: string;
  imageUrl?: string;
  lifespan?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface SpeciesPage {
  content: Species[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}
