import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import axios from "axios";
import { Endpoints } from "../../config/endpoints";
import type { IBranch, IBranchPayload } from "../../types/branch.type";

export const BRANCHES_QUERY_KEY = ["branches"] as const;

interface BranchFilters {
  search?: string;
  isActive?: string;
}

interface BranchesResponse {
  status: boolean;
  message: string;
  data: IBranch[];
}

export const useBranches = (filters: BranchFilters = {}) => {
  const url = Endpoints.backend_url + Endpoints.branches.list;

  return useQuery({
    queryKey: [...BRANCHES_QUERY_KEY, filters],
    queryFn: async (): Promise<IBranch[]> => {
      const params: Record<string, string> = {};
      if (filters.search?.trim()) params.search = filters.search.trim();
      if (filters.isActive === "true" || filters.isActive === "false") {
        params.isActive = filters.isActive;
      }

      const response = await axios.get<BranchesResponse>(url, {
        params,
        withCredentials: true,
      });
      return response.data.data;
    },
    placeholderData: keepPreviousData,
  });
};

export const useCreateBranch = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: IBranchPayload) => {
      const url = Endpoints.backend_url + Endpoints.branches.list;
      const response = await axios.post(url, data, { withCredentials: true });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BRANCHES_QUERY_KEY });
    },
  });
};

export const useUpdateBranch = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number;
      data: Partial<IBranchPayload>;
    }) => {
      const url = Endpoints.backend_url + Endpoints.branches.byId(id);
      const response = await axios.put(url, data, { withCredentials: true });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BRANCHES_QUERY_KEY });
    },
  });
};

export const useDeleteBranch = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = Endpoints.backend_url + Endpoints.branches.byId(id);
      const response = await axios.delete(url, { withCredentials: true });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BRANCHES_QUERY_KEY });
    },
  });
};
