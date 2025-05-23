export const MONGO_URI: string = process.env.MONGO_URI ?? "mongodb://localhost:27017/leadconnect"

export const HOSTS: string = process.env.HOSTS ?? "http://localhost:3000"

export const PORT: number = Number(process.env.PORT) || 3000;

export const SECURE_SSL: boolean = process.env.SECURE_SSL === "true";
