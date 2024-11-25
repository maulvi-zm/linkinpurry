export interface ApiResponse<T> {
    data: {
        success: boolean;
        message: string;
        body: T;
    }
}
