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
    });

    it('should upload file', async () => {
        const adapter = new MinioStorageAdapter();
        const result = await adapter.uploadFile({
            originalname: 't.txt',
            buffer: Buffer.from(''),
            size: 0,
        } as any, 'b');
        expect(putObject).toHaveBeenCalled();
        expect(result.bucket).toBe('b');
    });
});
