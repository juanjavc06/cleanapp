import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { File } from '../../../domain/entities/file.entity';
import { FileRepositoryInterface } from '../../../domain/interfaces/file-repository.interface';
import { FileDocument } from '../schemas/file.schema';

@Injectable()
export class FileRepository implements FileRepositoryInterface {
    constructor(
        @InjectModel('File') private fileModel: Model<FileDocument>,
    ) {}

    async create(file: File): Promise<File> {
        const created = new this.fileModel(file);
        return created.save();
    }

    async findById(id: string): Promise<File | null> {
        return this.fileModel.findById(id);
    }

    async update(id: string, data: Partial<File>): Promise<File | null> {
        return this.fileModel.findByIdAndUpdate(id, data, { new: true });
    }

    async delete(id: string): Promise<File | null> {
        return this.fileModel.findByIdAndDelete(id);
    }
}
