import { api } from "@/lib/axios";
import { handleApiError } from "./api.error";
import { ApiResponse } from "@/types/general.type";
import { Chat, MessageResponse } from "@/types/chat.type";

export const chatService = {
    getAllChat: async (): Promise<Chat> => {
        try {
            const response: ApiResponse<Chat> = await api.get("/chat");

            const data = response.data;
            if (!data.success || !data.body) {
                throw new Error(data.message || 'Fetch chat failed');
            } return data.body;
        } catch (error) {
            throw handleApiError(error, 'Fetch chat failed');
        }
    },

    getMessageHistory: async (id: string): Promise<MessageResponse[]> => {
        try {
            const response: ApiResponse<MessageResponse[]> = await api.get(`/chat/${id}`);

            const data = response.data;
            if (!data.success || !data.body) {
                throw new Error(data.message || 'Fetch message failed');
            }

            return data.body;
        } catch (error) {
            throw handleApiError(error, 'Fetch message failed');
        }
    },
}
