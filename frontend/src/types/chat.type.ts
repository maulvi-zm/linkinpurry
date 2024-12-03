export interface Message {
    from_id: string
    to_id: string
    message: string
    timestamp: Date
}

export interface MessageResponse {
    user: string,
    content: string,
    timestamp: string
}

export interface Chat {
    userId: string,
    userName: string,
    lastMessage?: string,
    timestamp?: string
}
