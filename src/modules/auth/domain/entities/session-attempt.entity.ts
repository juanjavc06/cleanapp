export class SessionAttempt {
    constructor(
        public readonly _id: string | undefined,
        public userId: string | null,
        public email: string,
        public ip: string,
        public success: boolean,
        public sessionId?: string | null,
        public createdAt?: Date,
    ) {}
}
