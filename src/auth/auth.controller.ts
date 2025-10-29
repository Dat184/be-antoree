import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Res,
  UseGuards,
  Req,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreateUserDto } from 'src/users/dto/create-user.dto';
import { Public, ResponseMessage, User } from 'src/decorator/customize';
import type { IUser } from 'src/users/user.interface';
import type { Request, Response } from 'express';
import { LocalAuthGuard } from './guard/local-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ResponseMessage('Registration successful')
  @Public()
  async register(@Body() registerDto: CreateUserDto) {
    return this.authService.handleRegister(registerDto);
  }

  @Post('login')
  @Public()
  @ResponseMessage('Login successful')
  @UseGuards(LocalAuthGuard)
  async login(
    @User() user: IUser,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.authService.handleLogin(user, response);
  }

  @Post('refresh')
  @Public()
  @ResponseMessage('Access token refreshed successfully')
  async refreshToken(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const refresh_token = request.cookies['refresh_token'];
    return this.authService.handleRefreshToken(refresh_token, response);
  }

  @Post('logout')
  @ResponseMessage('Logout successful')
  async logout(@Res({ passthrough: true }) response: Response) {
    return this.authService.logout(response);
  }
}
