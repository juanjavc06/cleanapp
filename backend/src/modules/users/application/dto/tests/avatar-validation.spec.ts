import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateUserDto } from '../create-user.dto';
import { UpdateUserDto } from '../update-user.dto';

const validAvatar = {
    bucket: 'b',
    key: 'k',
    originalName: 'file.png',
    extension: 'png',
    size: 1,
    url: '/file.png',
};

describe('Avatar validations', () => {
    it('should pass with valid avatar on create', async () => {
        const dto = plainToInstance(CreateUserDto, {
            name: 'A',
            familyName: 'B',
            email: 'a@b.com',
            password: 'pass',
            color: 'blue',
            rol_id: '1',
            avatar: validAvatar,
        });
        const errors = await validate(dto);
        expect(errors.length).toBe(0);
    });

    it('should fail with invalid avatar on create', async () => {
        const dto = plainToInstance(CreateUserDto, {
            name: 'A',
            familyName: 'B',
            email: 'a@b.com',
            password: 'pass',
            color: 'blue',
            rol_id: '1',
            avatar: { bucket: 'b' },
        });
        const errors = await validate(dto);
        expect(errors.some(e => e.property === 'avatar')).toBe(true);
    });

    it('should pass with valid avatar on update', async () => {
        const dto = plainToInstance(UpdateUserDto, {
            avatar: validAvatar,
        });
        const errors = await validate(dto);
        expect(errors.length).toBe(0);
    });

    it('should fail with invalid avatar on update', async () => {
        const dto = plainToInstance(UpdateUserDto, { avatar: { bucket: 'b' } });
        const errors = await validate(dto);
        expect(errors.some(e => e.property === 'avatar')).toBe(true);
    });
});
