import { Module } from '@nestjs/common';
import { USER_REPOSITORY } from './domain/repositories/user.repository';
import { EVENT_BUS } from './domain/services/event-bus';
import { PASSWORD_GENERATOR } from './domain/services/password-generator';
import { PASSWORD_HASHER } from './domain/services/password-hasher';
import { AssignPasswordUseCase } from './application/use-cases/assign-password.use-case';
import { CreateUserUseCase } from './application/use-cases/create-user.use-case';
import { GetUserUseCase } from './application/use-cases/get-user.use-case';
import { ListUsersUseCase } from './application/use-cases/list-users.use-case';
import { LoginUseCase } from './application/use-cases/login.use-case';
import { NestEventBus } from './infrastructure/events/nest-event-bus';
import { FirebaseModule } from './infrastructure/firebase/firebase.module';
import { UserCreatedListener } from './infrastructure/listeners/user-created.listener';
import { FirestoreUserRepository } from './infrastructure/repositories/firestore-user.repository';
import { BcryptPasswordHasher } from './infrastructure/services/bcrypt-password-hasher';
import { CryptoPasswordGenerator } from './infrastructure/services/crypto-password-generator';
import { AuthController } from './presentation/controllers/auth.controller';
import { UsersController } from './presentation/controllers/users.controller';

@Module({
  imports: [FirebaseModule],
  controllers: [UsersController, AuthController],
  providers: [
    { provide: USER_REPOSITORY, useClass: FirestoreUserRepository },
    { provide: PASSWORD_GENERATOR, useClass: CryptoPasswordGenerator },
    { provide: PASSWORD_HASHER, useClass: BcryptPasswordHasher },
    { provide: EVENT_BUS, useClass: NestEventBus },
    CreateUserUseCase,
    AssignPasswordUseCase,
    GetUserUseCase,
    ListUsersUseCase,
    LoginUseCase,
    UserCreatedListener,
  ],
})
export class UsersModule {}
