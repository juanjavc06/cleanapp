export class PasswordForgot {
    constructor(
        public readonly _id: string | undefined,
        public userId: string,
        public hash: string,
        public chain: string,
        public invalid: Date,
        public status: boolean,
    ) {}
}
