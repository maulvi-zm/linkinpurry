import { api } from "@/lib/axios";
import { handleApiError } from "./api.error";
import { ApiResponse } from "@/types/general.type";
import { ConnectionResponse } from "@/types/connection.type";


export const connectionService = {
    getConnectionRequest: async (id: string): Promise<ConnectionResponse[]> => {
        try {
            const response: ApiResponse<ConnectionResponse[]> = await api.get(`/connection/${id}`);

            const data = response.data;
            if (!data.success || !data.body) {
                throw new Error(data.message || 'Fetch connection request failed');
            }

            return data.body;
        } catch (error) {
            throw handleApiError(error, 'Fetch connection request failed');
        }
    },

};
