import { Test } from '@nestjs/testing';
import { LoginUseCase } from '../../application/use-cases/login.use-case';
import { AuthController } from './auth.controller';

describe('AuthController', () => {
  const login = { execute: jest.fn() };
  let controller: AuthController;

  beforeEach(async () => {
    jest.clearAllMocks();
    const moduleRef = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: LoginUseCase, useValue: login }],
    }).compile();
    controller = moduleRef.get(AuthController);
  });

  it('delegates to LoginUseCase and returns the user data', async () => {
    login.execute.mockResolvedValue({
      id: 'user-1',
      username: 'johan',
      email: 'johan@test.com',
    });

    const result = await controller.login({
      email: 'johan@test.com',
      password: 'MySecret123!',
    });

    expect(login.execute).toHaveBeenCalledWith({
      email: 'johan@test.com',
      password: 'MySecret123!',
    });
    expect(result).toEqual({
      id: 'user-1',
      username: 'johan',
      email: 'johan@test.com',
    });
    expect(result).not.toHaveProperty('password');
  });
});
