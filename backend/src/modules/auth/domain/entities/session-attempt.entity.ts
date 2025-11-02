export class SessionAttempt {
    constructor(
        public readonly _id: unknown,
        public userId: unknown,
        public email: string,
        public ip: string,
        public success: boolean,
        public sessionId?: unknown,
        public createdAt?: Date,
    ) {}
}
