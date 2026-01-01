'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/authStore'
import api from '@/lib/api'
import Navbar from '@/components/Navbar'
import PostCard from '@/components/PostCard'

interface Post {
  id: number
  content: string
  imageUrl?: string
  author: {
    id: number
    username: string
    displayName: string
    avatar?: string
  }
  originalPost?: Post
  quotedPost?: Post
  createdAt: string
  likesCount: number
  retweetsCount: number
  commentsCount: number
  isLiked: boolean
  isRetweeted: boolean
  isBookmarked?: boolean
}

export default function BookmarksPage() {
  const router = useRouter()
  const { user, isAuthenticated } = useAuthStore()
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }
    loadBookmarks()
  }, [isAuthenticated, router])

  const loadBookmarks = async () => {
    try {
      setLoading(true)
      const response = await api.get('/bookmarks', {
        params: { page, limit: 20 },
      })
      if (page === 1) {
        setPosts(response.data.posts)
      } else {
        setPosts((prev) => [...prev, ...response.data.posts])
      }
      setHasMore(response.data.posts.length === 20)
    } catch (error) {
      console.error('Error loading bookmarks:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLike = async (postId: number) => {
    try {
      await api.post(`/posts/${postId}/like`)
      setPosts((prev) =>
        prev.map((post) =>
          post.id === postId
            ? {
                ...post,
                isLiked: !post.isLiked,
                likesCount: post.isLiked ? post.likesCount - 1 : post.likesCount + 1,
              }
            : post
        )
      )
    } catch (error) {
      console.error('Error liking post:', error)
    }
  }

  const handleRetweet = async (postId: number) => {
    try {
      await api.post(`/posts/${postId}/retweet`)
      setPosts((prev) =>
        prev.map((post) =>
          post.id === postId
            ? {
                ...post,
                isRetweeted: !post.isRetweeted,
                retweetsCount: post.isRetweeted
                  ? post.retweetsCount - 1
                  : post.retweetsCount + 1,
              }
            : post
        )
      )
    } catch (error) {
      console.error('Error retweeting:', error)
    }
  }

  const handleDelete = async (postId: number) => {
    setPosts((prev) => prev.filter((post) => post.id !== postId))
  }

  const handleUpdate = () => {
    loadBookmarks()
  }

  if (!isAuthenticated) return null

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
          Bookmarks
        </h1>
        
        <div className="space-y-4">
          {loading && posts.length === 0 ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-ripple-default mx-auto"></div>
            </div>
          ) : posts.length === 0 ? (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
              No bookmarks yet. Start saving posts you like!
            </div>
          ) : (
            <>
              {posts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  onLike={handleLike}
                  onRetweet={handleRetweet}
                  onDelete={handleDelete}
                  onUpdate={handleUpdate}
                  currentUserId={user?.id}
                />
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

