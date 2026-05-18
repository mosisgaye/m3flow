// test/mocks/users.module.mock.ts
import { Module } from '@nestjs/common';
import { UsersController } from '../../src/users/users.controller';

// Mock service
const mockUsersService = {
  findById: jest.fn(),
  updateProfile: jest.fn(),
  // ...autres méthodes...
};

@Module({
  controllers: [UsersController],
  providers: [
    {
      provide: 'UsersService',
      useValue: mockUsersService
    }
  ],
  exports: ['UsersService']
})
export class MockUsersModule {}