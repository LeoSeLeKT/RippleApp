import {
  Controller,
  Get,
  Post,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { BookmarksService } from './bookmarks.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('bookmarks')
export class BookmarksController {
  constructor(private readonly bookmarksService: BookmarksService) {}

  @Post(':postId')
  @UseGuards(JwtAuthGuard)
  async bookmark(@Param('postId') postId: string, @Request() req) {
    return this.bookmarksService.bookmark(parseInt(postId), req.user.id);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  async getBookmarks(
    @Query('page') page: string,
    @Query('limit') limit: string,
    @Request() req,
  ) {
    return this.bookmarksService.getBookmarks(
      req.user.id,
      parseInt(page) || 1,
      parseInt(limit) || 20,
    );
  }

  @Get(':postId/status')
  @UseGuards(JwtAuthGuard)
  async getBookmarkStatus(@Param('postId') postId: string, @Request() req) {
    const isBookmarked = await this.bookmarksService.isBookmarked(
      parseInt(postId),
      req.user.id,
    );
    return { isBookmarked };
  }
}

