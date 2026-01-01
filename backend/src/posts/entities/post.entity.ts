import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Like } from './like.entity';
import { Retweet } from './retweet.entity';
import { Comment } from '../../comments/entities/comment.entity';
import { Bookmark } from '../../bookmarks/entities/bookmark.entity';

@Entity('posts')
export class Post {
  @PrimaryGeneratedColumn()
  id: number;

  @Column('text')
  content: string;

  @Column({ nullable: true })
  imageUrl: string;

  @ManyToOne(() => User, (user) => user.posts, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'authorId' })
  author: User;

  @Column()
  authorId: number;

  @ManyToOne(() => Post, (post) => post.retweets, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'originalPostId' })
  originalPost: Post;

  @Column({ nullable: true })
  originalPostId: number;

  @ManyToOne(() => Post, (post) => post.quotes, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'quotedPostId' })
  quotedPost: Post;

  @Column({ nullable: true })
  quotedPostId: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => Like, (like) => like.post)
  likes: Like[];

  @OneToMany(() => Retweet, (retweet) => retweet.post)
  retweets: Retweet[];

  @OneToMany(() => Comment, (comment) => comment.post)
  comments: Comment[];

  @OneToMany(() => Post, (post) => post.originalPost)
  retweetPosts: Post[];

  @OneToMany(() => Post, (post) => post.quotedPost)
  quotes: Post[];

  @OneToMany(() => Bookmark, (bookmark) => bookmark.post)
  bookmarks: Bookmark[];
}

