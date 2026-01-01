import { Injectable, NotFoundException, ForbiddenException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Post } from './entities/post.entity';
import { Like } from './entities/like.entity';
import { Retweet } from './entities/retweet.entity';
import { UsersService } from '../users/users.service';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationType } from '../notifications/entities/notification.entity';

@Injectable()
export class PostsService {
  constructor(
    @InjectRepository(Post)
    private postsRepository: Repository<Post>,
    @InjectRepository(Like)
    private likesRepository: Repository<Like>,
    @InjectRepository(Retweet)
    private retweetsRepository: Repository<Retweet>,
    @Inject(forwardRef(() => UsersService))
    private usersService: UsersService,
    @Inject(forwardRef(() => NotificationsService))
    private notificationsService: NotificationsService,
  ) {}

  async create(userId: number, content: string, imageUrl?: string, quotedPostId?: number) {
    const post = this.postsRepository.create({
      content,
      imageUrl,
      authorId: userId,
      quotedPostId: quotedPostId || null,
    });
    const savedPost = await this.postsRepository.save(post);
    
    await this.updateStreak(userId);
    
    return savedPost;
  }

  async updateStreak(userId: number) {
    const user = await this.usersService.findOne(userId);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const lastPostDate = user.lastPostDate ? new Date(user.lastPostDate) : null;
    if (lastPostDate) {
      lastPostDate.setHours(0, 0, 0, 0);
    }
    
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (!lastPostDate || lastPostDate.getTime() === today.getTime()) {
      return;
    } else if (lastPostDate && lastPostDate.getTime() === yesterday.getTime()) {
      user.currentStreak = (user.currentStreak || 0) + 1;
    } else {
      user.currentStreak = 1;
    }
    
    if (user.currentStreak > (user.longestStreak || 0)) {
      user.longestStreak = user.currentStreak;
    }
    
    user.lastPostDate = today;
    await this.usersService.update(userId, {
      currentStreak: user.currentStreak,
      longestStreak: user.longestStreak,
      lastPostDate: user.lastPostDate,
    });
  }

  async findAll(page: number = 1, limit: number = 20, userId?: number) {
    const skip = (page - 1) * limit;
    const query = this.postsRepository
      .createQueryBuilder('post')
      .leftJoinAndSelect('post.author', 'author')
      .leftJoinAndSelect('post.originalPost', 'originalPost')
      .leftJoinAndSelect('originalPost.author', 'originalAuthor')
      .leftJoinAndSelect('post.quotedPost', 'quotedPost')
      .leftJoinAndSelect('quotedPost.author', 'quotedAuthor')
      .leftJoinAndSelect('post.likes', 'likes')
      .leftJoinAndSelect('post.retweets', 'retweets')
      .leftJoinAndSelect('post.comments', 'comments')
      .orderBy('post.createdAt', 'DESC')
      .skip(skip)
      .take(limit);

    if (userId) {
      query.where('post.authorId = :userId', { userId });
    }

    const [posts, total] = await query.getManyAndCount();

    return {
      posts: posts.map((post) => ({
        ...post,
        likesCount: post.likes?.length || 0,
        retweetsCount: post.retweets?.length || 0,
        commentsCount: post.comments?.length || 0,
        isLiked: userId ? post.likes?.some((like) => like.userId === userId) : false,
        isRetweeted: userId ? post.retweets?.some((rt) => rt.userId === userId) : false,
      })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: number, userId?: number) {
    const post = await this.postsRepository.findOne({
      where: { id },
      relations: ['author', 'originalPost', 'originalPost.author', 'quotedPost', 'quotedPost.author', 'likes', 'retweets', 'comments'],
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    return {
      ...post,
      likesCount: post.likes?.length || 0,
      retweetsCount: post.retweets?.length || 0,
      commentsCount: post.comments?.length || 0,
      isLiked: userId ? post.likes?.some((like) => like.userId === userId) : false,
      isRetweeted: userId ? post.retweets?.some((rt) => rt.userId === userId) : false,
    };
  }

  async update(id: number, userId: number, content: string, imageUrl?: string) {
    const post = await this.postsRepository.findOne({
      where: { id },
      relations: ['author'],
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    if (post.authorId !== userId) {
      throw new ForbiddenException('You can only edit your own posts');
    }

    post.content = content;
    if (imageUrl !== undefined) {
      post.imageUrl = imageUrl;
    }

    return this.postsRepository.save(post);
  }

  async delete(id: number, userId: number) {
    const post = await this.postsRepository.findOne({
      where: { id },
      relations: ['author'],
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    if (post.authorId !== userId) {
      throw new ForbiddenException('You can only delete your own posts');
    }

    await this.postsRepository.remove(post);
    return { message: 'Post deleted successfully' };
  }

  async like(postId: number, userId: number) {
    const post = await this.findOne(postId);
    const existingLike = await this.likesRepository.findOne({
      where: { postId, userId },
    });

    if (existingLike) {
      await this.likesRepository.remove(existingLike);
      return { liked: false };
    }

    const like = this.likesRepository.create({ postId, userId });
    await this.likesRepository.save(like);
    
    await this.notificationsService.create(
      post.authorId,
      userId,
      NotificationType.LIKE,
      postId,
    );
    
    return { liked: true };
  }

  async retweet(postId: number, userId: number) {
    const originalPost = await this.postsRepository.findOne({
      where: { id: postId },
      relations: ['author'],
    });

    if (!originalPost) {
      throw new NotFoundException('Post not found');
    }

    const existingRetweet = await this.retweetsRepository.findOne({
      where: { postId, userId },
    });

    if (existingRetweet) {
      await this.retweetsRepository.remove(existingRetweet);
      return { retweeted: false };
    }

    const retweet = this.retweetsRepository.create({ postId, userId });
    await this.retweetsRepository.save(retweet);
    
    await this.notificationsService.create(
      originalPost.authorId,
      userId,
      NotificationType.RETWEET,
      postId,
    );
    
    return { retweeted: true };
  }

  async getFeed(userId: number, page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;
    
    const query = this.postsRepository
      .createQueryBuilder('post')
      .leftJoinAndSelect('post.author', 'author')
      .leftJoinAndSelect('post.originalPost', 'originalPost')
      .leftJoinAndSelect('originalPost.author', 'originalAuthor')
      .leftJoinAndSelect('post.quotedPost', 'quotedPost')
      .leftJoinAndSelect('quotedPost.author', 'quotedAuthor')
      .leftJoinAndSelect('post.likes', 'likes')
      .leftJoinAndSelect('post.retweets', 'retweets')
      .leftJoinAndSelect('post.comments', 'comments')
      .leftJoin('follows', 'follow', 'follow.followingId = post.authorId AND follow.followerId = :userId', { userId })
      .where('post.authorId = :userId OR follow.followerId = :userId', { userId })
      .orderBy('post.createdAt', 'DESC')
      .skip(skip)
      .take(limit);

    const [posts, total] = await query.getManyAndCount();

    return {
      posts: posts.map((post) => ({
        ...post,
        likesCount: post.likes?.length || 0,
        retweetsCount: post.retweets?.length || 0,
        commentsCount: post.comments?.length || 0,
        isLiked: post.likes?.some((like) => like.userId === userId) || false,
        isRetweeted: post.retweets?.some((rt) => rt.userId === userId) || false,
      })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }
}

