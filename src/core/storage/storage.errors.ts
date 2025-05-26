

import { AppError } from "../../shared/appError";

export class StorageError extends AppError {
    constructor(message: string) {
        super(message);
    }
}