import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { FollowsService } from './follows.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('follows')
export class FollowsController {
  constructor(private readonly followsService: FollowsService) {}

  @Post(':userId')
  @UseGuards(JwtAuthGuard)
  async follow(@Param('userId') userId: string, @Request() req) {
    return this.followsService.follow(req.user.id, parseInt(userId));
  }

  @Delete(':userId')
  @UseGuards(JwtAuthGuard)
  async unfollow(@Param('userId') userId: string, @Request() req) {
    return this.followsService.unfollow(req.user.id, parseInt(userId));
  }

  @Get(':userId/followers')
  @UseGuards(JwtAuthGuard)
  async getFollowers(@Param('userId') userId: string) {
    return this.followsService.getFollowers(parseInt(userId));
  }

  @Get(':userId/following')
  @UseGuards(JwtAuthGuard)
  async getFollowing(@Param('userId') userId: string) {
    return this.followsService.getFollowing(parseInt(userId));
  }

  @Get(':userId/status')
  @UseGuards(JwtAuthGuard)
  async getFollowStatus(@Param('userId') userId: string, @Request() req) {
    const isFollowing = await this.followsService.isFollowing(
      req.user.id,
      parseInt(userId),
    );
    return { isFollowing };
  }
}

