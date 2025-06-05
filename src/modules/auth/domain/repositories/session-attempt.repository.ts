import { SessionAttempt } from '../entities/session-attempt.entity';

export abstract class SessionAttemptRepository {
    abstract create(attempt: SessionAttempt): Promise<SessionAttempt>;
    abstract findRecentFailed(userId: string | null, ip: string, since: Date): Promise<SessionAttempt[]>;
}
