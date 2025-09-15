

// -------------------- Types --------------------
export type Note = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
};

export type Tenant = {
  plan: string;
  slug: string;
};

export type User = {
  id: string;
  email: string;
  role: "ADMIN" | "MEMBER";
  tenant: Tenant;
};

type ApiErrorResponse = {
  error?: string;
  message?: string;
};

// -------------------- Generic fetch wrapper --------------------
export async function apiFetch<T>(
  path: string,
  options: Omit<RequestInit, "body"> & { body?: { [key: string]: unknown } } = {}
): Promise<T> {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(path, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (!res.ok) {
    let message = res.statusText;
    try {
      const errorData: ApiErrorResponse = await res.json();
      if (errorData.error) message = errorData.error;
      else if (errorData.message) message = errorData.message;
    } catch {
      // ignore JSON parse failure
    }
    throw new Error(message);
  }

  try {
    return (await res.json()) as T;
  } catch {
    return {} as T;
  }
}

// -------------------- Auth Helpers --------------------
export async function login(email: string, password: string) {
  const res = await apiFetch<{ token: string; user: User }>("/api/auth/login", {
    method: "POST",
    body: { email, password },
  });

  if (typeof window !== "undefined") {
    localStorage.setItem("token", res.token);
  }

  return res;
}

export function logout() {
  if (typeof window !== "undefined") {
    localStorage.removeItem("token");
  }
}

// -------------------- Notes Helpers --------------------
export async function getNotes() {
  return apiFetch<{ notes: Note[]; tenant: Tenant }>("/api/notes");
}

export async function createNote(title: string, content: string) {
  return apiFetch<{ note: Note }>("/api/notes", {
    method: "POST",
    body: { title, content },
  });
}

export async function deleteNote(id: string) {
  return apiFetch<{ success: boolean }>(`/api/notes/${id}`, {
    method: "DELETE",
  });
}

// -------------------- Tenant Helpers --------------------
export async function upgradeTenant(slug: string) {
  return apiFetch<{ plan: string }>(`/api/tenants/${slug}/upgrade`, {
    method: "POST",
  });
}

