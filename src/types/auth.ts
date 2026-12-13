export interface SimulatedUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  createdAt: string;
  isSimulated: true;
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
