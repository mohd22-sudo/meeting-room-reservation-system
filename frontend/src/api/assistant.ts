import axios from "axios";

interface ChatPayload {
  message: string;
  token: string;
}

interface ChatResponse {
  reply: string;
}

const aiApi = axios.create({
  baseURL: import.meta.env.VITE_AI_BASE_URL,
});

export async function sendAssistantMessage(message: string): Promise<string> {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Missing authentication token");
  }

  const response = await aiApi.post<ChatResponse>(
    "/chat",
    {
      message,
      token,
    } as ChatPayload
  );

  return response.data.reply;
}