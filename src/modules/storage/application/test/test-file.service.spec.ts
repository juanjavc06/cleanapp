import { Test, TestingModule } from '@nestjs/testing';
import { TestFileService } from './test-file.service';


// import { UploadFileUseCase } from 'src/modules/storage/application/use-cases/upload-file.use-case';
// import { GetFileUrlUseCase } from 'src/modules/storage/application/use-cases/get-file-url.use-case';
// import { DeleteFileUseCase } from 'src/modules/storage/application/use-cases/delete-file.use-case';

import { UploadFileUseCase } from '../../application/use-cases/upload-file.use-case';
import { GetFileUrlUseCase } from '../../application/use-cases/get-file-url.use-case';
import { DeleteFileUseCase } from '../../application/use-cases/delete-file.use-case';

describe('TestFileService', () => {
  let service: TestFileService;
  const mockUpload = { execute: jest.fn() };
  const mockGetUrl = { execute: jest.fn() };
  const mockDelete = { execute: jest.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TestFileService,
        { provide: UploadFileUseCase, useValue: mockUpload },
        { provide: GetFileUrlUseCase, useValue: mockGetUrl },
        { provide: DeleteFileUseCase, useValue: mockDelete },
      ],
    }).compile();

    service = module.get<TestFileService>(TestFileService);
  });

  afterEach(() => jest.clearAllMocks());

  it('debe subir un archivo y devolver una URL', async () => {
    const mockFile: Express.Multer.File = {
      buffer: Buffer.from('archivo de prueba'),
      originalname: 'foto.png',
      mimetype: 'image/png',
      size: 100,
      fieldname: 'file',
      encoding: '7bit',
      destination: '',
      filename: '',
      path: '',
      stream: undefined!,
    };

    const fakeUrl = 'https://mock-bucket.s3.amazonaws.com/test/foto.png';
    mockUpload.execute.mockResolvedValue(fakeUrl);

    const result = await service.uploadFile(mockFile);

    expect(mockUpload.execute).toHaveBeenCalled();
    expect(result).toBe(fakeUrl);
  });

  it('debe obtener una URL firmada de un archivo', async () => {
    const key = 'test/ejemplo.png';
    const fakeSignedUrl = 'https://mock-url.com/test/ejemplo.png';
    mockGetUrl.execute.mockResolvedValue(fakeSignedUrl);

    const result = await service.getUrl(key);

    expect(mockGetUrl.execute).toHaveBeenCalledWith({
      key,
      bucket: 'test-bucket',
    });

    expect(result).toBe(fakeSignedUrl);
  });

  it('debe eliminar un archivo', async () => {
    const key = 'test/archivo-a-borrar.png';
    mockDelete.execute.mockResolvedValue(undefined);

    await service.deleteFile(key);

    expect(mockDelete.execute).toHaveBeenCalledWith({
      key,
      bucket: 'test-bucket',
    });
  });
});
