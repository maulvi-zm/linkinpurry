// Generic API Response Wrapper
export interface ApiResponse<T> {
    success: boolean;
    message: string;
    body: T;
}

// Login API (1A)
export interface LoginRequest {
    identifier: string; // username or email
    password: string;
}

export interface LoginResponse {
    token: string;
}

// Register API (1B)
export interface RegisterRequest {
    username: string;
    email: string;
    name: string;
    password: string;
}

export interface RegisterResponse {
    token: string;
}

// Get Profile API (2A)
export interface GetProfileResponse {
    name: string;
    description: string;
    profile_photo: string;
    relevant_posts: Array<Post>;
}

// Update Profile API (2B)
export interface UpdateProfileRequest {
    name: string;
    description: string;
    profile_photo: File; // Assuming file upload for photo
    work_history: string;
    skills: string;
}

// Feed-related APIs (4A, 4B, 4C, 4D)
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


