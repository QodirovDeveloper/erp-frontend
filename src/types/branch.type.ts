export interface IBranch {
  id: number;
  name: string;
  address: string;
  phone: string | null;
  latitude: string | null;
  longitude: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface IBranchPayload {
  name: string;
  address: string;
  phone?: string | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
  isActive?: boolean;
}

export interface IBranchForm {
  name: string;
  address: string;
  phone: string;
  latitude: string;
  longitude: string;
  isActive: string;
}
