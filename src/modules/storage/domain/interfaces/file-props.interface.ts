export interface FileProps {
    _id?: string;
    bucket: string;
    key: string;
    originalName: string;
    extension: string;
    size: number;
    url: string;
    history?: { action: string; timestamp: Date }[];
}
