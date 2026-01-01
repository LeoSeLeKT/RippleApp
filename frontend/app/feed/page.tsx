'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/authStore'
import api from '@/lib/api'
import Navbar from '@/components/Navbar'
import PostCard from '@/components/PostCard'
import CreatePost from '@/components/CreatePost'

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
  createdAt: string
  likesCount: number
  retweetsCount: number
  commentsCount: number
  isLiked: boolean
  isRetweeted: boolean
}

export default function FeedPage() {
  const router = useRouter()
  const { user, isAuthenticated } = useAuthStore()
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const observerTarget = useRef<HTMLDivElement>(null)

  const loadFeed = async (currentPage: number = 1) => {
    try {
      setLoading(true)
      const response = await api.get('/posts/feed', {
        params: { page: currentPage, limit: 20 },
      })
      if (currentPage === 1) {
        setPosts(response.data.posts)
      } else {
        setPosts((prev) => [...prev, ...response.data.posts])
      }
      setHasMore(response.data.posts.length === 20)
    } catch (error) {
      console.error('Error loading feed:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }
    loadFeed(1)
    setPage(1)
  }, [isAuthenticated, router])

  const handlePostCreated = () => {
    setPage(1)
    loadFeed(1)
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
    loadFeed(1)
  }

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          const nextPage = page + 1
          setPage(nextPage)
          loadFeed(nextPage)
        }
      },
      { threshold: 0.1 }
    )

    if (observerTarget.current) {
      observer.observe(observerTarget.current)
    }

    return () => {
      if (observerTarget.current) {
        observer.unobserve(observerTarget.current)
      }
    }
  }, [hasMore, loading, page])

  useEffect(() => {
    if (page > 1) {
      loadFeed(page)
    }
  }, [page])

  if (!isAuthenticated) return null

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <CreatePost onPostCreated={handlePostCreated} />
        
        <div className="mt-8 space-y-4">
          {loading && posts.length === 0 ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-ripple-default mx-auto"></div>
            </div>
          ) : posts.length === 0 ? (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
              No posts yet. Start following people or create your first post!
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
              <div ref={observerTarget} className="h-10 flex items-center justify-center">
                {loading && hasMore && (
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-ripple-default"></div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

