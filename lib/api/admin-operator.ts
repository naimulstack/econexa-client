import { apiClient } from "@/lib/apiClient";
import { getAuthToken } from "@/lib/auth-client";

export interface CreateOperatorPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
}

export interface Operator {
  _id: string;
  authUserId: string;
  name: string;
  email: string;
  phone?: string;
  role: "OPERATOR";
  isActive: boolean;
  createdAt: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export const createOperator = async (
  payload: CreateOperatorPayload,
): Promise<Operator> => {
  const token = await getAuthToken();

  const response = await apiClient.post<ApiResponse<Operator>>(
    "/operators/",
    payload,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return response.data.data;
};