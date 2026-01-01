import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification, NotificationType } from './entities/notification.entity';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private notificationsRepository: Repository<Notification>,
  ) {}

  async create(
    userId: number,
    actorId: number,
    type: NotificationType,
    postId?: number,
  ) {
    if (userId === actorId) {
      return null;
    }

    const notification = this.notificationsRepository.create({
      userId,
      actorId,
      type,
      postId,
      read: false,
    });

    return this.notificationsRepository.save(notification);
  }

  async getNotifications(userId: number, page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;
    const [notifications, total] = await this.notificationsRepository.findAndCount({
      where: { userId },
      relations: ['actor', 'post', 'post.author'],
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });

    return {
      notifications,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async markAsRead(notificationId: number, userId: number) {
    const notification = await this.notificationsRepository.findOne({
      where: { id: notificationId, userId },
    });

    if (notification) {
      notification.read = true;
      return this.notificationsRepository.save(notification);
    }
    return null;
  }

  async markAllAsRead(userId: number) {
    await this.notificationsRepository.update(
      { userId, read: false },
      { read: true },
    );
    return { message: 'All notifications marked as read' };
  }

  async getUnreadCount(userId: number): Promise<number> {
    return this.notificationsRepository.count({
      where: { userId, read: false },
    });
  }
}

