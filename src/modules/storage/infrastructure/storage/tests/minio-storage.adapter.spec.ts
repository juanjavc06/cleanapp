import { MinioStorageAdapter } from '../minio-storage.adapter';
import { Client } from 'minio';

jest.mock('minio');

describe('MinioStorageAdapter', () => {
    const putObject = jest.fn().mockResolvedValue(null);
    const bucketExists = jest.fn().mockResolvedValue(true);
    const makeBucket = jest.fn().mockResolvedValue(null);
    const removeObject = jest.fn().mockResolvedValue(null);
    const getObject = jest.fn().mockResolvedValue({
        on: (event: string, cb: (...args: any[]) => void) => {
            if (event === 'end') cb();
        },
    });

    beforeEach(() => {
        (Client as unknown as jest.Mock).mockImplementation(() => ({
            bucketExists,
            makeBucket,
            putObject,
            removeObject,
            getObject,
        }));
        process.env.STORAGE_BUCKET = 'app';
    });

    it('should upload file', async () => {
        const adapter = new MinioStorageAdapter();
        const result = await adapter.uploadFile({
            originalname: 't.txt',
            buffer: Buffer.from(''),
            size: 0,
        } as any, 'b', 'url');
        expect(putObject).toHaveBeenCalled();
        expect(result.bucket).toBe('b');
    });

    it('should handle bucket path', async () => {
        const adapter = new MinioStorageAdapter();
        await adapter.uploadFile({
            originalname: 't.txt',
            buffer: Buffer.from(''),
            size: 0,
        } as any, 'bucket/prefix', 'url', 'key');
        expect(putObject).toHaveBeenCalledWith('app', 'bucket/prefix/key', expect.any(Buffer));
    });

    it('should delete file with bucket path', async () => {
        const adapter = new MinioStorageAdapter();
        await adapter.deleteFile('bucket/prefix', 'key');
        expect(removeObject).toHaveBeenCalledWith('app', 'bucket/prefix/key');
    });

    it('should get file with bucket path', async () => {
        const adapter = new MinioStorageAdapter();
        await adapter.getFile('bucket/prefix', 'key');
        expect(getObject).toHaveBeenCalledWith('app', 'bucket/prefix/key');
    });
});
