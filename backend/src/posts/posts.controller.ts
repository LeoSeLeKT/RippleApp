import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { PostsService } from './posts.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';

@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@Body() createPostDto: CreatePostDto, @Request() req) {
    return this.postsService.create(
      req.user.id,
      createPostDto.content,
      createPostDto.imageUrl,
      createPostDto.quotedPostId,
    );
  }

  @Get('feed')
  @UseGuards(JwtAuthGuard)
  async getFeed(
    @Query('page') page: string,
    @Query('limit') limit: string,
    @Request() req,
  ) {
    return this.postsService.getFeed(
      req.user.id,
      parseInt(page) || 1,
      parseInt(limit) || 20,
    );
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  async findAll(
    @Query('page') page: string,
    @Query('limit') limit: string,
    @Query('userId') userId: string,
    @Request() req,
  ) {
    return this.postsService.findAll(
      parseInt(page) || 1,
      parseInt(limit) || 20,
      userId ? parseInt(userId) : req.user.id,
    );
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async findOne(@Param('id') id: string, @Request() req) {
    return this.postsService.findOne(parseInt(id), req.user.id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  async update(
    @Param('id') id: string,
    @Body() updatePostDto: UpdatePostDto,
    @Request() req,
  ) {
    return this.postsService.update(
      parseInt(id),
      req.user.id,
      updatePostDto.content,
      updatePostDto.imageUrl,
    );
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async delete(@Param('id') id: string, @Request() req) {
    return this.postsService.delete(parseInt(id), req.user.id);
  }

  @Post(':id/like')
  @UseGuards(JwtAuthGuard)
  async like(@Param('id') id: string, @Request() req) {
    return this.postsService.like(parseInt(id), req.user.id);
  }

  @Post(':id/retweet')
  @UseGuards(JwtAuthGuard)
  async retweet(@Param('id') id: string, @Request() req) {
    return this.postsService.retweet(parseInt(id), req.user.id);
  }
}

