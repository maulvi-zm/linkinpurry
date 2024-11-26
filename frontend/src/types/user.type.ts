import { Post } from "./feed.type";

export interface GetProfileResponse {
    id: number;
    name: string;
    email: string;
    username: string;
    work_history: string;
    skills: string;
    profile_photo: string;
    connection_count: number;
    is_connected?: boolean;
    relevant_posts?: Array<Post>;
}

export interface UpdateProfileRequest {
    name?: string;
    description?: string;
    profile_photo?: File;
    work_history?: string;
    skills?: string;
}


