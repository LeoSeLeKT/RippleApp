import { Injectable, NotFoundException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Comment } from './entities/comment.entity';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationType } from '../notifications/entities/notification.entity';
import { PostsService } from '../posts/posts.service';

@Injectable()
export class CommentsService {
  constructor(
    @InjectRepository(Comment)
    private commentsRepository: Repository<Comment>,
    @Inject(forwardRef(() => NotificationsService))
    private notificationsService: NotificationsService,
    @Inject(forwardRef(() => PostsService))
    private postsService: PostsService,
  ) {}

  async create(userId: number, postId: number, content: string) {
    const comment = this.commentsRepository.create({
      content,
      authorId: userId,
      postId,
    });
    const savedComment = await this.commentsRepository.save(comment);
    
    const post = await this.postsService.findOne(postId);
    
    await this.notificationsService.create(
      post.authorId,
      userId,
      NotificationType.COMMENT,
      postId,
    );
    
    return this.commentsRepository.findOne({
      where: { id: savedComment.id },
      relations: ['author'],
    });
  }

  async findByPost(postId: number) {
    return this.commentsRepository.find({
      where: { postId },
      relations: ['author'],
      order: { createdAt: 'DESC' },
    });
  }

  async delete(id: number, userId: number) {
    const comment = await this.commentsRepository.findOne({
      where: { id },
      relations: ['author'],
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (comment.authorId !== userId) {
      throw new NotFoundException('You can only delete your own comments');
    }

    await this.commentsRepository.remove(comment);
    return { message: 'Comment deleted successfully' };
  }
}

