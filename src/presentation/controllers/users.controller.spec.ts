import { Test } from '@nestjs/testing';
import { CreateUserUseCase } from '../../application/use-cases/create-user.use-case';
import { GetUserUseCase } from '../../application/use-cases/get-user.use-case';
import { ListUsersUseCase } from '../../application/use-cases/list-users.use-case';
import { UsersController } from './users.controller';

describe('UsersController', () => {
  const createUser = { execute: jest.fn() };
  const getUser = { execute: jest.fn() };
  const listUsers = { execute: jest.fn() };
  let controller: UsersController;

  beforeEach(async () => {
    jest.clearAllMocks();
    const moduleRef = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        { provide: CreateUserUseCase, useValue: createUser },
        { provide: GetUserUseCase, useValue: getUser },
        { provide: ListUsersUseCase, useValue: listUsers },
      ],
    }).compile();
    controller = moduleRef.get(UsersController);
  });

  it('creates a user and returns the use case result', async () => {
    createUser.execute.mockResolvedValue({
      id: 'user-1',
      username: 'johan',
      email: 'johan@test.com',
      generatedPassword: 'Generated-Pass-1!',
    });

    const result = await controller.create({
      username: 'johan',
      email: 'johan@test.com',
    });

    expect(createUser.execute).toHaveBeenCalledWith({
      username: 'johan',
      email: 'johan@test.com',
      password: undefined,
    });
    expect(result.generatedPassword).toBe('Generated-Pass-1!');
    expect(result).not.toHaveProperty('password');
  });

  it('returns a user by id', async () => {
    getUser.execute.mockResolvedValue({
      id: 'user-1',
      username: 'johan',
      email: 'johan@test.com',
    });

    await expect(controller.findOne('user-1')).resolves.toEqual({
      id: 'user-1',
      username: 'johan',
      email: 'johan@test.com',
    });
    expect(getUser.execute).toHaveBeenCalledWith('user-1');
  });

  it('lists users', async () => {
    listUsers.execute.mockResolvedValue([]);

    await expect(controller.findAll()).resolves.toEqual([]);
    expect(listUsers.execute).toHaveBeenCalledTimes(1);
  });
});
