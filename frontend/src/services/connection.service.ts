import { api } from "@/lib/axios";
import { handleApiError } from "./api.error";
import { ApiResponse } from "@/types/general.type";
import { GetConnectionRequestResponse, GetConnectionResponse } from "@/types/connection.type";
import { GetProfileResponse } from "@/types/user.type";


export const connectionService = {
    getConnectionRequest: async (id: string): Promise<GetConnectionRequestResponse[]> => {
        try {
            const response: ApiResponse<GetConnectionRequestResponse[]> = await api.get(`/connection/request/${id}`);

            const data = response.data;
            if (!data.success || !data.body) {
                throw new Error(data.message || 'Fetch connection request failed');
            }

            return data.body;
        } catch (error) {
            throw handleApiError(error, 'Fetch connection request failed');
        }
    },

    createConnectionRequest: async (userId: string): Promise<boolean> => {
        try {
            const response: ApiResponse<{}> = await api.post(`/connection/${userId}`);

            const data = response.data;
            if (!data.success) {
                throw new Error(data.message || 'Create connection request failed');
            }

            return true;
        } catch (error) {
            throw handleApiError(error, 'Create connection request failed');
        }
    },

    deleteConnectionRequest: async (userId: string): Promise<boolean> => {
        try {
            const response: ApiResponse<{}> = await api.delete(`/connection/${userId}`);

            const data = response.data;
            if (!data.success) {
                throw new Error(data.message || 'Connection deletion failed');
            }

            return true;
        } catch (error) {
            throw handleApiError(error, 'Connection deletion failed');
        }
    },

    getAllConnections: async (id: string): Promise<GetConnectionResponse[]> => {
        try {
            const response: ApiResponse<GetConnectionResponse[]> = await api.get(`/connection/${id}`);

            const data = response.data;
            if (!data.success || !data.body) {
                throw new Error(data.message || 'Fetch connections failed');
            }

            return data.body;
        } catch (error) {
            throw handleApiError(error, 'Fetch connections failed');
        }
    },

    connectionAction: async (id: string, action: 'accept' | 'reject'): Promise<boolean> => {
        try {
            const response: ApiResponse<{}> = await api.post(`/connection/${id}/${action}`);

            const data = response.data;
            if (!data.success) {
                throw new Error(data.message || 'Connection action failed');
            }

            return true;
        } catch (error) {
            throw handleApiError(error, 'Connection action failed');
        }
    },

    getConnectionRecommendation: async (id: string): Promise<GetProfileResponse[]> => {
        try {
            const response: ApiResponse<GetProfileResponse[]> = await api.get(`/connection/recommendations/${id}`);

            const data = response.data;
            if (!data.success) {
                throw new Error(data.message || 'Connection recommendations fetching failed');
            }

            return data.body;
        } catch (error) {
            throw handleApiError(error, 'Connection reccomendations fetching failed');
        }
    }
}
