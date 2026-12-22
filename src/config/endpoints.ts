export const Endpoints = {
  backend_url: import.meta.env.VITE_BACKEND_URL,
  auth: {
    login: "/auth/employees/login",
    register: "/auth/employees/register",
    me: "/employees/me",
    logout: "/auth/employees/logout",
  },
  employees: {
    list: "/employees",
    byId: (id: number | string) => `/employees/${id}`,
    getAll: "/employees",
    delete: (id: number) => `/employees/${id}`,
  },
  branches: {
    list: "/branches",
    byId: (id: number | string) => `/branches/${id}`,
  },
};
