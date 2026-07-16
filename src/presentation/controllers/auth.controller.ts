import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { UserResult } from '../../application/dtos/user-result';
import { LoginUseCase } from '../../application/use-cases/login.use-case';
import { LoginDto } from '../dtos/login.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly loginUseCase: LoginUseCase) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() dto: LoginDto): Promise<UserResult> {
    return this.loginUseCase.execute({
      email: dto.email,
      password: dto.password,
    });
  }
}
