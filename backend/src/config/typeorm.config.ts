import { DataSource, DataSourceOptions } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { Post } from '../posts/entities/post.entity';
import { Like } from '../posts/entities/like.entity';
import { Retweet } from '../posts/entities/retweet.entity';
import { Comment } from '../comments/entities/comment.entity';
import { Follow } from '../follows/entities/follow.entity';
import { Bookmark } from '../bookmarks/entities/bookmark.entity';
import { Notification } from '../notifications/entities/notification.entity';

export const typeOrmConfig: DataSourceOptions = {
  type: 'sqlite',
  database: 'ripple.db',
  entities: [User, Post, Like, Retweet, Comment, Follow, Bookmark, Notification],
  synchronize: true, // In production, use migrations instead
  logging: false,
};

export const AppDataSource = new DataSource(typeOrmConfig);

