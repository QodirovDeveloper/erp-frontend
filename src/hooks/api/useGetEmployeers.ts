import { keepPreviousData, useQuery } from "@tanstack/react-query";
import axios from "axios";
import { Endpoints } from "../../config/endpoints";
import type { IEmployee } from "../../types/employee.type";

export interface IEmployeeList {
  users: IEmployeeListItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export type IEmployeeListItem = Pick<
  IEmployee,
  | "fullName"
  | "username"
  | "role"
  | "position"
  | "baseSalary"
  | "salaryType"
  | "specialization"
  | "percentageRate"
  | "hireDate"
  | "email"
> & { id: number };

interface GetEmployeersResponse {
  status: boolean;
  message: string;
  data: IEmployeeList;
}

interface GetEmployeersParams {
  page: number;
  limit: number;
}

export const EMPLOYEERS_QUERY_KEY = ["employeers"] as const;

const useGetEmployeers = ({ page, limit }: GetEmployeersParams) => {
  const url = Endpoints.backend_url + Endpoints.employees.getAll;

  const onGetEmployeers = async () => {
    const response = await axios.get<GetEmployeersResponse>(url, {
      params: { page, limit },
      withCredentials: true,
    });
    return response.data.data;
  };

  const { data, isPending, error } = useQuery({
    queryKey: [...EMPLOYEERS_QUERY_KEY, page, limit],
    queryFn: onGetEmployeers,
    placeholderData: keepPreviousData,
  });

  return [data, isPending, error] as const;
};

export default useGetEmployeers;
