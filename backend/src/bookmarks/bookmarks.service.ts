import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Bookmark } from './entities/bookmark.entity';

@Injectable()
export class BookmarksService {
  constructor(
    @InjectRepository(Bookmark)
    private bookmarksRepository: Repository<Bookmark>,
  ) {}

  async bookmark(postId: number, userId: number) {
    const existingBookmark = await this.bookmarksRepository.findOne({
      where: { postId, userId },
    });

    if (existingBookmark) {
      await this.bookmarksRepository.remove(existingBookmark);
      return { bookmarked: false };
    }

    const bookmark = this.bookmarksRepository.create({ postId, userId });
    await this.bookmarksRepository.save(bookmark);
    return { bookmarked: true };
  }

  async getBookmarks(userId: number, page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;
    const [bookmarks, total] = await this.bookmarksRepository.findAndCount({
      where: { userId },
      relations: ['post', 'post.author', 'post.quotedPost', 'post.quotedPost.author'],
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });

    return {
      posts: bookmarks.map((bookmark) => bookmark.post),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async isBookmarked(postId: number, userId: number): Promise<boolean> {
    const bookmark = await this.bookmarksRepository.findOne({
      where: { postId, userId },
    });
    return !!bookmark;
  }
}

