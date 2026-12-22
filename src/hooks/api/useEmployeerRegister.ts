import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { Endpoints } from "../../config/endpoints";
import type { IRegisterEmployeerForm } from "../../types/register.employeer.form";
import { EMPLOYEES_QUERY_KEY } from "./useEmployees";

const useEmployeerRegister = () => {
  const url = Endpoints.backend_url + Endpoints.auth.register;
  const queryClient = useQueryClient();

  const { mutateAsync, isPending, isSuccess } = useMutation({
    mutationKey: ["employeer-register"],
    mutationFn: (data: IRegisterEmployeerForm) => {
      const { avatar: _avatar, ...payload } = data;
      return axios.post(url, payload, { withCredentials: true });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EMPLOYEES_QUERY_KEY });
    },
  });

  return [mutateAsync, isPending, isSuccess] as const;
};

export default useEmployeerRegister;
