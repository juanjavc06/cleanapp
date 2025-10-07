import { FileProps } from '../interfaces/file-props.interface';

export class File {
    constructor(
        public readonly _id: unknown,
        public bucket: string,
        public key: string,
        public originalName: string,
        public extension: string,
        public size: number,
        public url: string,
        public history: { action: string; timestamp: Date }[] = [],
        
        
        // public createdAt: string,
        // public updatedAt: string,
    ) {}

    static create(props: FileProps): File {
        return new File(
            props._id,
            props.bucket,
            props.key,
            props.originalName,
            props.extension,
            props.size,
            props.url,
            props.history ?? [],
            // props.createdAt,
            // props.updatedAt,
        );
    }

    addHistory(action: string) {
        this.history.push({ action, timestamp: new Date() });
    }
}
