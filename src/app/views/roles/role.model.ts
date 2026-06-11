export interface Role {
  id: number;
  name: string;
  description?: string;
  permissions?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface RolePage {
  content: Role[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}
