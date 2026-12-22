import { Endpoints } from "../../config/endpoints";
import axios from "axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export const useDeleteEmployeer = () => {
  const queryClient = useQueryClient();
  const onLogin = async (id: number) => {
    const url = Endpoints.backend_url + Endpoints.employees.delete(id);
    const response = await axios.delete(url, {
      withCredentials: true,
    });
    return response.data;
  };

  const { mutateAsync, isPending, isSuccess, error } = useMutation({
    mutationKey: ["login"],
    mutationFn: onLogin,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["employeers"],
        refetchType: "active",
      });
    },
  });

  return [mutateAsync, isPending, isSuccess, error] as const;
};
