export function getCurrentUser() {
    return {
        id: "1",
        connections: [
            "q"
        ]
    }
}
export function getProfileData(id: string) {
    return {
        id,
        name: "John Doe",
        avatarUrl: "https://github.com/shadcn.png",
        shortDescription: "Software Developer | Open Source Enthusiast",
        connectionCount: 500,
        email: "john.doe@example.com",
        workHistory: [
            { title: "Senior Developer", company: "Tech Corp" },
            { title: "Junior Developer", company: "Startup Inc" },
        ],
        skills: ["JavaScript", "React", "Node.js", "TypeScript"],
        recentPosts: [
            { title: "The Future of Web Development", excerpt: "In this post, we explore..." },
            { title: "Best Practices for React Hooks", excerpt: "Learn how to effectively use..." },
        ],
    }
}

