// src/auth/auth.controller.ts
import { 
  Controller, 
  Post, 
  Body, 
  HttpCode, 
  HttpStatus, 
  UseGuards, 
  Request, 
  Get,
  ValidationPipe,
  UnauthorizedException,
  Headers,
  Response
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { Public } from '../common/decorators/public.decorator';
import { RefreshTokenGuard } from './guards/refresh-token.guard';
import * as csrf from 'csrf';

@Controller('auth')
export class AuthController {
  private tokens = new csrf();
  
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(@Body(ValidationPipe) registerDto: RegisterDto, @Response() res) {
    const result = await this.authService.register(registerDto);
    
    // Génération des tokens CSRF
    const secret = this.tokens.secretSync();
    const csrfToken = this.tokens.create(secret);
    
    // Stockage du secret dans la session
    if (res.req.session) {
      res.req.session.csrfSecret = secret;
    }
    
    return res.status(HttpStatus.CREATED).json({
      ...result,
      csrfToken,
    });
  }

  @Public()
  @UseGuards(LocalAuthGuard)
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body(ValidationPipe) loginDto: LoginDto, @Response() res) {
    const result = await this.authService.login(loginDto);
    
    // Génération des tokens CSRF
    const secret = this.tokens.secretSync();
    const csrfToken = this.tokens.create(secret);
    
    // Stockage du secret dans la session
    if (res.req.session) {
      res.req.session.csrfSecret = secret;
    }
    
    return res.status(HttpStatus.OK).json({
      ...result,
      csrfToken,
    });
  }

  @Public()
  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  async forgotPassword(@Body(ValidationPipe) forgotPasswordDto: ForgotPasswordDto) {
    return this.authService.forgotPassword(forgotPasswordDto);
  }

  @Public()
  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  async resetPassword(@Body(ValidationPipe) resetPasswordDto: ResetPasswordDto) {
    return this.authService.resetPassword(resetPasswordDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  getProfile(@Request() req) {
    return req.user;
  }

  @Public()
  @UseGuards(RefreshTokenGuard)
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refreshTokens(@Request() req, @Response() res) {
    // Vérifier que le jeton de rafraîchissement est dans la demande
    if (!req.user || !req.user.refreshToken) {
      throw new UnauthorizedException('Refresh token is required');
    }
    
    const { refreshToken } = req.user;
    const userId = req.user.id;
    
    const tokens = await this.authService.refreshTokens(userId, refreshToken);
    
    // Génération des tokens CSRF
    const secret = this.tokens.secretSync();
    const csrfToken = this.tokens.create(secret);
    
    // Stockage du secret dans la session
    if (res.req.session) {
      res.req.session.csrfSecret = secret;
    }
    
    return res.status(HttpStatus.OK).json({
      ...tokens,
      csrfToken,
    });
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(@Request() req, @Headers('authorization') auth: string) {
    const token = auth?.split(' ')[1];
    if (!token) {
      throw new UnauthorizedException('Invalid token');
    }
    
    return this.authService.logout(req.user.id, token);
  }

  @Public()
  @Get('csrf-token')
  @HttpCode(HttpStatus.OK)
  getCsrfToken(@Response() res) {
    const secret = this.tokens.secretSync();
    const csrfToken = this.tokens.create(secret);
    
    // Stockage du secret dans la session
    if (res.req.session) {
      res.req.session.csrfSecret = secret;
    }
    
    return res.status(HttpStatus.OK).json({ csrfToken });
  }
}

