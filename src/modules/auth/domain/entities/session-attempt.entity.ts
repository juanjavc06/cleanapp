export class SessionAttempt {
    constructor(
        public readonly _id: unknown,
        public userId: string | null,
        public email: string,
        public ip: string,
        public success: boolean,
        public sessionId?: string | null,
        public createdAt?: Date,
    ) {}
}
