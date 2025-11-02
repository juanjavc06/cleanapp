import { Controller, Post, UploadedFile, UseInterceptors, Body, Param, Delete, Put } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { FileService } from '../../application/services/file.service';
import { CreateFileDto } from 'src/shared/application/dtos/create-file.dto';
import { UpdateFileDto } from 'src/shared/application/dtos/update-file.dto';

@Controller('storage')
export class FileController {
    constructor(private readonly fileService: FileService) {}

    // @Post(':bucket')
    // @UseInterceptors(FileInterceptor('file'))
    // upload(@Param('bucket') bucket: string, @UploadedFile() file: Express.Multer.File) {
    //     const dto: CreateFileDto = { bucket, file, path: "" };
    //     return this.fileService.uploadFile(dto);
    // }

    // @Put(':id')
    // @UseInterceptors(FileInterceptor('file'))
    // update(@Param('id') id: string, @Body('bucket') bucket: string, @UploadedFile() file: Express.Multer.File) {
    //     const dto: UpdateFileDto = { id, bucket, file };
    //     return this.fileService.updateFile(dto);
    // }

    // @Delete(':id')
    // remove(@Param('id') id: string) {
    //     return this.fileService.deleteFile(id);
    // }
}
