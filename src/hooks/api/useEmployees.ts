import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import axios from "axios";
import { Endpoints } from "../../config/endpoints";
import type { IEmployee, IUpdateEmployee } from "../../types/employee.type";

export const EMPLOYEES_QUERY_KEY = ["employees"] as const;

interface EmployeeFilters {
  search?: string;
  role?: string;
  salaryType?: string;
  status?: string;
}

interface EmployeesResponse {
  status: boolean;
  message: string;
  data: IEmployee[];
}

export const useEmployees = (filters: EmployeeFilters = {}) => {
  const url = Endpoints.backend_url + Endpoints.employees.list;

  return useQuery({
    queryKey: [...EMPLOYEES_QUERY_KEY, filters],
    queryFn: async (): Promise<IEmployee[]> => {
      const params: Record<string, string> = {};
      if (filters.search?.trim()) params.search = filters.search.trim();
      if (filters.role) params.role = filters.role;
      if (filters.salaryType) params.salaryType = filters.salaryType;
      if (filters.status) params.status = filters.status;

      const response = await axios.get<EmployeesResponse>(url, {
        params,
        withCredentials: true,
      });
      return response.data.data;
    },
    placeholderData: keepPreviousData,
  });
};

export const useUpdateEmployee = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number;
      data: IUpdateEmployee;
    }) => {
      const url = Endpoints.backend_url + Endpoints.employees.byId(id);
      const response = await axios.put(url, data, { withCredentials: true });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EMPLOYEES_QUERY_KEY });
    },
  });
};

export const useDeleteEmployee = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = Endpoints.backend_url + Endpoints.employees.byId(id);
      const response = await axios.delete(url, { withCredentials: true });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EMPLOYEES_QUERY_KEY });
    },
  });
};
