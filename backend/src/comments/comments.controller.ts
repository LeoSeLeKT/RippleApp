import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { CommentsService } from './comments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateCommentDto } from './dto/create-comment.dto';

@Controller('comments')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@Body() createCommentDto: CreateCommentDto, @Request() req) {
    return this.commentsService.create(
      req.user.id,
      createCommentDto.postId,
      createCommentDto.content,
    );
  }

  @Get('post/:postId')
  @UseGuards(JwtAuthGuard)
  async findByPost(@Param('postId') postId: string) {
    return this.commentsService.findByPost(parseInt(postId));
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async delete(@Param('id') id: string, @Request() req) {
    return this.commentsService.delete(parseInt(id), req.user.id);
  }
}

