export interface Post {
    id: string;
    content: string;
    createdAt: string;
    updatedAt?: string;
    creatorId: string;
    creatorName: string;
    creatorPhoto: string;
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

