import { Injectable, NotFoundException, BadRequestException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Follow } from './entities/follow.entity';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationType } from '../notifications/entities/notification.entity';

@Injectable()
export class FollowsService {
  constructor(
    @InjectRepository(Follow)
    private followsRepository: Repository<Follow>,
    @Inject(forwardRef(() => NotificationsService))
    private notificationsService: NotificationsService,
  ) {}

  async follow(followerId: number, followingId: number) {
    if (followerId === followingId) {
      throw new BadRequestException('Cannot follow yourself');
    }

    const existingFollow = await this.followsRepository.findOne({
      where: { followerId, followingId },
    });

    if (existingFollow) {
      throw new BadRequestException('Already following this user');
    }

    const follow = this.followsRepository.create({
      followerId,
      followingId,
    });

    const savedFollow = await this.followsRepository.save(follow);
    
    await this.notificationsService.create(
      followingId,
      followerId,
      NotificationType.FOLLOW,
    );
    
    return savedFollow;
  }

  async unfollow(followerId: number, followingId: number) {
    const follow = await this.followsRepository.findOne({
      where: { followerId, followingId },
    });

    if (!follow) {
      throw new NotFoundException('Not following this user');
    }

    await this.followsRepository.remove(follow);
    return { message: 'Unfollowed successfully' };
  }

  async isFollowing(followerId: number, followingId: number): Promise<boolean> {
    const follow = await this.followsRepository.findOne({
      where: { followerId, followingId },
    });
    return !!follow;
  }

  async getFollowers(userId: number) {
    return this.followsRepository.find({
      where: { followingId: userId },
      relations: ['follower'],
    });
  }

  async getFollowing(userId: number) {
    return this.followsRepository.find({
      where: { followerId: userId },
      relations: ['following'],
    });
  }
}

