export interface Message {
    from_id: string
    to_id: string
    message: string
    timestamp: Date
}

export interface MessageResponse {
    user: string,
    message: string,
    timestamp: string
    id?: string,
    from_id: string,
    to_id: string,
}

export interface Chat {
    userId: string,
    userName: string,
    lastMessage?: string,
    timestamp?: string
}
