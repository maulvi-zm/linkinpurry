import axios from "axios";

export class ApiError extends Error {
    constructor(
        public status: number,
        public message: string,
        public data?: any
    ) {
        super(message);
        this.name = 'ApiError';
    }
}

export const handleApiError = (error: unknown, defaultMessage: string) => {
    if (axios.isAxiosError(error)) {
        throw new ApiError(
            error.response?.status ?? 500,
            error.response?.data?.message ?? defaultMessage,
            error.response?.data
        );
    }
    throw error;
};
