import { api } from "@/lib/axios";
import { ApiResponse } from "@/types/general.type";
import { handleApiError } from "./api.error";
import { GetProfileResponse } from "@/types/user.type";

export const userService = {
    /**
     * Retrieves a user by their ID
     * @param id User ID
     * @returns User if successful
     * @throws Error if retrieval fails
     */
    getUserById: async (id: string): Promise<GetProfileResponse> => {
        try {
            const response: ApiResponse<GetProfileResponse> = await api.get(`/profile/${id}`);
            const data = response.data;

            if (!data.success || !data.body) {
                throw new Error(data.message || 'Failed to fetch user');
            }

            return data.body;
        } catch (error) {
            throw handleApiError(error, 'Failed to fetch user');
        }
    },

    /**
     * Retrieves all users
     * @returns Array of Users if successful
     * @throws Error if retrieval fails
     */
    getUsers: async (query: string = '', offset: number = 0, limit: number = 10): Promise<GetProfileResponse[]> => {
        try {
            let url = '/profile';
            const params = new URLSearchParams();
            
            if (query.length > 0) {
                params.append('search', query);
            }
            params.append('offset', offset.toString());
            params.append('limit', limit.toString());
    
            if (params.toString()) {
                url += `?${params.toString()}`;
            }
    
            const response: ApiResponse<GetProfileResponse[]> = await api.get(url);
            const data = response.data;
    
            if (!data.success || !data.body) {
                throw new Error(data.message || 'Failed to fetch users');
            }
    
            return data.body;
        } catch (error) {
            throw handleApiError(error, 'Failed to fetch users');
        }
    },

    /**
     * Updates a user's work history
     * @param id User ID
     * @param workHistory Updated work history data
     * @returns Updated User if successful
     * @throws Error if update fails
     */
    updateWorkHistory: async (id: string, workHistory: string) => {
        try {
            const formData = new FormData();
            formData.append('work_history', workHistory);
            const response: ApiResponse<GetProfileResponse> = await api.put(`/profile/${id}`,
                formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            const data = response.data;

            if (!data.success || !data.body) {
                throw new Error(data.message || 'Failed to update work history');
            }

            return data.body;
        } catch (error) {
            throw handleApiError(error, 'Failed to update work history');
        }
    },

    /**
     * Updates a user's skills
     * @param id User ID
     * @param skills Updated skills data
     * @returns Updated User if successful
     * @throws Error if update fails
     */
    updateSkills: async (id: string, skills: string) => {
        try {
            const formData = new FormData();
            formData.append('skills', skills);
            const response: ApiResponse<GetProfileResponse> = await api.put(`/profile/${id}`,
                formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            const data = response.data;

            if (!data.success || !data.body) {
                throw new Error(data.message || 'Failed to update skills');
            }

            return data.body;
        } catch (error) {
            throw handleApiError(error, 'Failed to update skills');
        }
    },

    /**
     * Updates a user's profile photo
     * @param id User ID
     * @param photoFile Photo file to upload
     * @returns Updated User if successful
     * @throws Error if update fails
     */
    updateProfileGeneral: async (id: string, photoFile?: File, name?: string) => {
        try {
            const formData = new FormData();

            if (photoFile) {
                formData.append('profile_photo', photoFile);
            }

            if (name) {
                formData.append('name', name);
            }

            const response: ApiResponse<GetProfileResponse> = await api.put(
                `/profile/${id}`,
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                }
            );

            const data = response.data;

            if (!data.success || !data.body) {
                throw new Error(data.message || 'Failed to update profile photo');
            }

            return data.body;
        } catch (error) {
            throw handleApiError(error, 'Failed to update profile photo');
        }
    },
};

