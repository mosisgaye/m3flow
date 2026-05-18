// Exemple de correction pour src/users/users.controller.ts
import {
  Controller,
  Get,
  Put,
  Body,
  UseGuards,
  Request,
  Post,
  UploadedFile,
  UseInterceptors,
  UnauthorizedException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';

@Controller('users') // Assurez-vous que c'est 'users' et non autre chose
export class UsersController {
  constructor(private usersService: UsersService) {}

  @UseGuards(JwtAuthGuard)
  @Get('me')
async getProfile(@Request() req) {
  // Vérifier si l'ID utilisateur existe dans le token JWT
  const userId = req.user?.sub || req.user?.id;
  
  if (!userId) {
    throw new UnauthorizedException('User not properly authenticated');
  }
  
  return this.usersService.findById(userId);
}

  @UseGuards(JwtAuthGuard)
  @Put('profile') // Route: /api/v1/users/profile
  async updateProfile(@Request() req, @Body() updateProfileDto: UpdateProfileDto) {
    return this.usersService.updateProfile(req.user.sub, updateProfileDto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('change-password') // Route: /api/v1/users/change-password
  async changePassword(@Request() req, @Body() changePasswordDto: ChangePasswordDto) {
    return this.usersService.changePassword(req.user.sub, changePasswordDto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('avatar')
  @UseInterceptors(FileInterceptor('avatar'))
  async uploadAvatar(@Request() req, @UploadedFile() file) {
    // Correction pour l'erreur "Cannot read properties of undefined (reading 'filename')"
    if (!file) {
      throw new Error('No file uploaded');
    }
    const fileUrl = `/uploads/avatars/${file.filename}`;
    return this.usersService.uploadAvatar(req.user.sub, fileUrl);
  }
}