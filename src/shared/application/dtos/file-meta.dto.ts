export interface FileMetaDto {
    id?: string;
    bucket: string;
    key: string;
    originalName: string;
    extension: string;
    size: number;
    url: string;
}
