export class Session {
    constructor(
        public readonly _id: string | undefined,
        public userId: string,
        public expiresAt: Date,
        public keepSession: boolean,
        public status: boolean,
        public ip: string,
        public refreshToken?: string,
        public refreshExpiresAt?: Date,
    ) {}
}
