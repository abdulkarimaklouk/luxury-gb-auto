export interface SimulatedUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role?: 'customer' | 'admin';
  createdAt: string;
  isSimulated?: boolean;
}

export interface RegisterInput {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}
