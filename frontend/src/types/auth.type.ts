export interface LoginResponse {
    token: string;
}

export interface LoginRequest {
    identifier: string; // username or email
    password: string;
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
