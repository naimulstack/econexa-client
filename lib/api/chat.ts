import { apiClient } from "@/lib/apiClient";

export interface Chat {
  _id: string;
  message: string;
  reply: string;
  createdAt: string;
  updatedAt: string;
}

export async function sendChatMessage(message: string): Promise<Chat> {
  const res = await apiClient<Chat>("/chats", {
    method: "POST",
    body: { message },
  });

  return res.data;
}
