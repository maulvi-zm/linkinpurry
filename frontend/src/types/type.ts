export interface ApiResponse<T> {
    data: {
        success: boolean;
        message: string;
        body: T;
    }
}

export interface LoginRequest {
    identifier: string; // username or email
    password: string;
}

export interface LoginResponse {
    token: string;
}

export interface RegisterRequest {
    username: string;
    email: string;
    name: string;
    password: string;
    password_confirmation: string;
}

export interface RegisterResponse {
    token: string;
}

export interface GetProfileResponse {
    name: string;
    description: string;
    profile_photo: string;
    relevant_posts: Array<Post>;
}

export interface UpdateProfileRequest {
    name: string;
    description: string;
    profile_photo: File;
    work_history: string;
    skills: string;
}

export interface Post {
    id: string;
    content: string;
    createdAt: string;
    updatedAt?: string;
}

export interface GetFeedResponse {
    posts: Array<Post>;
}

export interface CreateFeedRequest {
    content: string;
}

export interface UpdateFeedRequest {
    content: string;
}


