import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from '../auth.service';
import { UserRepository } from 'src/modules/users/domain/repositories/user.repository';
import { SessionRepository } from '../../../domain/repositories/session.repository';
import { PasswordForgotRepository } from '../../../domain/repositories/password-forgot.repository';
import { SessionAttemptRepository } from '../../../domain/repositories/session-attempt.repository';
import { UnauthorizedException, NotFoundException } from '@nestjs/common';
import { Session } from '../../../domain/entities/session.entity';
import { PasswordForgot } from '../../../domain/entities/password-forgot.entity';
import { SessionAttempt } from '../../../domain/entities/session-attempt.entity';
import { hashPassword } from 'src/shared/utils/password-hash';

jest.mock('nodemailer', () => ({
  createTransport: jest.fn(() => ({ sendMail: jest.fn().mockResolvedValue({}) })),
}));

describe('AuthService', () => {
  let service: AuthService;
  const mockUserRepo = {
    findByEmail: jest.fn(),
    update: jest.fn(),
  };
  const mockSessionRepo = {
    create: jest.fn(),
    findById: jest.fn(),
    invalidate: jest.fn(),
  };
  const mockPasswordRepo = {
    create: jest.fn(),
    findValidByHash: jest.fn(),
    invalidate: jest.fn(),
  };
  const mockAttemptRepo = {
    create: jest.fn(),
    findRecentFailed: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UserRepository, useValue: mockUserRepo },
        { provide: SessionRepository, useValue: mockSessionRepo },
        { provide: PasswordForgotRepository, useValue: mockPasswordRepo },
        { provide: SessionAttemptRepository, useValue: mockAttemptRepo },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    jest.clearAllMocks();
    process.env.SECRET = 'secret';
  });

  it('should login a user', async () => {
    const hashed = await hashPassword('pass');
    mockUserRepo.findByEmail.mockResolvedValue({ _id: '1', email: 'a@a.com', password: hashed, active: true });
    mockAttemptRepo.findRecentFailed.mockResolvedValue([]);
    mockSessionRepo.create.mockResolvedValue(new Session('s1', '1', new Date(), false, true, 'ip'));
    mockAttemptRepo.create.mockResolvedValue({});

    const result = await service.login({ email: 'a@a.com', password: 'pass' }, 'ip');
    expect(result.user.email).toBe('a@a.com');
    expect(mockSessionRepo.create).toHaveBeenCalled();
  });

  it('should throw on invalid credentials', async () => {
    const hashed = await hashPassword('pass');
    mockUserRepo.findByEmail.mockResolvedValue({ _id: '1', email: 'a@a.com', password: hashed, active: true });
    mockAttemptRepo.findRecentFailed.mockResolvedValue([]);
    await expect(service.login({ email: 'a@a.com', password: 'bad' }, 'ip')).rejects.toThrow(UnauthorizedException);
    expect(mockAttemptRepo.create).toHaveBeenCalled();
  });

  it('should logout', async () => {
    await service.logout('s1');
    expect(mockSessionRepo.invalidate).toHaveBeenCalledWith('s1');
  });

  it('should send recovery email', async () => {
    mockUserRepo.findByEmail.mockResolvedValue({ _id: '1', email: 'a@a.com' });
    mockPasswordRepo.create.mockResolvedValue(new PasswordForgot('pf', '1', 'h', 'c', new Date(), true));

    const result = await service.recovery({ email: 'a@a.com' });
    expect(result.token).toBeDefined();
    expect(mockPasswordRepo.create).toHaveBeenCalled();
  });

  it('should update password with token', async () => {
    mockUserRepo.findByEmail.mockResolvedValue({ _id: '1', email: 'a@a.com' });
    mockPasswordRepo.findValidByHash.mockResolvedValue(new PasswordForgot('pf', '1', 'h', 'c', new Date(), true));

    const res = await service.updatePassword({ email: 'a@a.com', password: 'new', token: 'h' });
    expect(res).toBe(true);
    expect(mockUserRepo.update).toHaveBeenCalledWith('1', { password: expect.any(String) });
    expect(mockPasswordRepo.invalidate).toHaveBeenCalled();
  });

  it('should throw if user not found on recovery', async () => {
    mockUserRepo.findByEmail.mockResolvedValue(null);
    await expect(service.recovery({ email: 'x@x.com' })).rejects.toThrow(NotFoundException);
  });
});
