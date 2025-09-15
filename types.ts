export interface Tenant {
  id: string;
  slug: string;
  plan: "FREE" | "PRO";
}

export interface User {
  id: string;
  email: string;
  role: "ADMIN" | "MEMBER";
  tenant: Tenant;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Note {
  id: string;
  title: string;
  content: string;
}
