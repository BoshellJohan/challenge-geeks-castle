import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { UserResult } from '../../application/dtos/user-result';
import { CreateUserUseCase } from '../../application/use-cases/create-user.use-case';
import { GetUserUseCase } from '../../application/use-cases/get-user.use-case';
import { ListUsersUseCase } from '../../application/use-cases/list-users.use-case';
import { CreateUserDto } from '../dtos/create-user.dto';

@Controller('users')
export class UsersController {
  constructor(
    private readonly createUser: CreateUserUseCase,
    private readonly getUser: GetUserUseCase,
    private readonly listUsers: ListUsersUseCase,
  ) {}

  @Post()
  create(@Body() dto: CreateUserDto): Promise<UserResult> {
    return this.createUser.execute({
      username: dto.username,
      email: dto.email,
      password: dto.password,
    });
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<UserResult> {
    return this.getUser.execute(id);
  }

  @Get()
  findAll(): Promise<UserResult[]> {
    return this.listUsers.execute();
  }
}
