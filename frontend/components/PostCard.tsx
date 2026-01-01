'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'
import api from '@/lib/api'
import QuotePostButton from './QuotePostButton'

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

interface PostCardProps {
  post: Post
  onLike: (postId: number) => void
  onRetweet: (postId: number) => void
  onDelete?: (postId: number) => void
  onUpdate?: () => void
  currentUserId?: number
}

export default function PostCard({ 
  post, 
  onLike, 
  onRetweet, 
  onDelete,
  onUpdate,
  currentUserId 
}: PostCardProps) {
  const router = useRouter()
  const [showComments, setShowComments] = useState(false)
  const [comments, setComments] = useState<any[]>([])
  const [commentText, setCommentText] = useState('')
  const [loadingComments, setLoadingComments] = useState(false)
  const [showMenu, setShowMenu] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editContent, setEditContent] = useState(post.content)
  const [editImageUrl, setEditImageUrl] = useState(post.imageUrl || '')
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isBookmarked, setIsBookmarked] = useState(post.isBookmarked || false)
  const [showImageModal, setShowImageModal] = useState(false)

  const isOwnPost = currentUserId === post.author.id

  const handleBookmark = async () => {
    try {
      await api.post(`/bookmarks/${post.id}`)
      setIsBookmarked(!isBookmarked)
    } catch (error) {
      console.error('Error bookmarking post:', error)
    }
  }

  const handleShowComments = async () => {
    if (!showComments) {
      setLoadingComments(true)
      try {
        const response = await api.get(`/comments/post/${post.id}`)
        setComments(response.data)
      } catch (error) {
        console.error('Error loading comments:', error)
      } finally {
        setLoadingComments(false)
      }
    }
    setShowComments(!showComments)
  }

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!commentText.trim()) return

    try {
      const response = await api.post('/comments', {
        postId: post.id,
        content: commentText,
      })
      setComments([response.data, ...comments])
      setCommentText('')
    } catch (error) {
      console.error('Error adding comment:', error)
    }
  }

  const handleEdit = () => {
    setIsEditing(true)
    setEditContent(post.content)
    setEditImageUrl(post.imageUrl || '')
    setShowMenu(false)
  }

  const handleSaveEdit = async () => {
    if (!editContent.trim()) return

    setIsSaving(true)
    try {
      await api.put(`/posts/${post.id}`, {
        content: editContent,
        imageUrl: editImageUrl.trim() || undefined,
      })
      setIsEditing(false)
      if (onUpdate) {
        onUpdate()
      }
    } catch (error) {
      console.error('Error updating post:', error)
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancelEdit = () => {
    setIsEditing(false)
    setEditContent(post.content)
    setEditImageUrl(post.imageUrl || '')
  }

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this Ripple?')) return

    setIsDeleting(true)
    try {
      await api.delete(`/posts/${post.id}`)
      if (onDelete) {
        onDelete(post.id)
      }
    } catch (error) {
      console.error('Error deleting post:', error)
    } finally {
      setIsDeleting(false)
      setShowMenu(false)
    }
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700">
      {post.originalPost && (
        <div className="mb-4 pl-4 border-l-4 border-ripple-light">
          <div className="text-sm text-gray-500 dark:text-gray-400 mb-2">
            Retweeted by {post.author.displayName}
          </div>
          <div className="bg-gray-50 dark:bg-gray-900 rounded p-3">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-full bg-gradient-ripple flex items-center justify-center text-white font-semibold">
                {post.originalPost.author.displayName[0].toUpperCase()}
              </div>
              <div>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {post.originalPost.author.displayName}
                </span>
                <span className="text-gray-500 dark:text-gray-400 ml-2">
                  @{post.originalPost.author.username}
                </span>
              </div>
            </div>
            <p className="text-gray-900 dark:text-white">{post.originalPost.content}</p>
          </div>
        </div>
      )}

      <div className="flex gap-4">
        <div className="w-12 h-12 rounded-full bg-gradient-ripple flex items-center justify-center text-white font-semibold flex-shrink-0">
          {post.author.avatar ? (
            <img
              src={post.author.avatar}
              alt={post.author.displayName}
              className="w-full h-full rounded-full object-cover"
            />
          ) : (
            post.author.displayName[0].toUpperCase()
          )}
        </div>

        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span
                className="font-semibold text-gray-900 dark:text-white hover:text-ripple-dark dark:hover:text-ripple-light cursor-pointer"
                onClick={() => router.push(`/profile/${post.author.id}`)}
              >
                {post.author.displayName}
              </span>
              <span className="text-gray-500 dark:text-gray-400">
                @{post.author.username}
              </span>
              <span className="text-gray-400 dark:text-gray-500">·</span>
              <span className="text-gray-500 dark:text-gray-400 text-sm">
                {format(new Date(post.createdAt), 'MMM d, yyyy')}
              </span>
            </div>
            {isOwnPost && (
              <div className="relative">
                <button
                  onClick={() => setShowMenu(!showMenu)}
                  className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  aria-label="Post options"
                >
                  <svg
                    className="w-5 h-5 text-gray-500 dark:text-gray-400"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                  </svg>
                </button>
                {showMenu && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setShowMenu(false)}
                    />
                    <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-20">
                      <button
                        onClick={handleEdit}
                        className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-t-lg transition-colors"
                      >
                        Edit Ripple
                      </button>
                      <button
                        onClick={handleDelete}
                        disabled={isDeleting}
                        className="w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-b-lg transition-colors disabled:opacity-50"
                      >
                        {isDeleting ? 'Deleting...' : 'Delete Ripple'}
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {isEditing ? (
            <div className="mb-3 space-y-3">
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                rows={4}
                maxLength={280}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-ripple-default focus:border-transparent resize-none"
              />
              <input
                type="url"
                value={editImageUrl}
                onChange={(e) => setEditImageUrl(e.target.value)}
                placeholder="Image URL (optional)"
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-ripple-default focus:border-transparent text-sm"
              />
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {editContent.length}/280
                </span>
                <div className="flex-1" />
                <button
                  onClick={handleCancelEdit}
                  className="px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveEdit}
                  disabled={isSaving || !editContent.trim()}
                  className="px-4 py-2 text-sm bg-gradient-to-r from-ripple-light to-ripple-dark hover:from-ripple-default hover:to-ripple-darker text-white rounded-md transition-colors disabled:opacity-50"
                >
                  {isSaving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </div>
          ) : (
            <>
              <p className="text-gray-900 dark:text-white mb-3 whitespace-pre-wrap">
                {post.content}
              </p>
            </>
          )}

          {post.quotedPost && (
            <div className="mb-3 pl-4 border-l-4 border-ripple-light bg-gray-50 dark:bg-gray-900 rounded p-3">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-full bg-gradient-ripple flex items-center justify-center text-white font-semibold">
                  {post.quotedPost.author.displayName[0].toUpperCase()}
                </div>
                <div>
                  <span className="font-semibold text-gray-900 dark:text-white text-sm">
                    {post.quotedPost.author.displayName}
                  </span>
                  <span className="text-gray-500 dark:text-gray-400 ml-2 text-sm">
                    @{post.quotedPost.author.username}
                  </span>
                </div>
              </div>
              <p className="text-gray-900 dark:text-white text-sm mb-2">{post.quotedPost.content}</p>
              {post.quotedPost.imageUrl && (
                <div className="rounded-lg overflow-hidden">
                  <img
                    src={post.quotedPost.imageUrl}
                    alt="Quoted post image"
                    className="w-full h-auto max-h-48 object-cover"
                  />
                </div>
              )}
            </div>
          )}

          {post.imageUrl && (
            <div className="mb-3 rounded-lg overflow-hidden">
              <img
                src={post.imageUrl}
                alt="Post image"
                className="w-full h-auto max-h-96 object-cover cursor-pointer hover:opacity-90 transition-opacity"
                onClick={() => setShowImageModal(true)}
              />
            </div>
          )}

          {showImageModal && post.imageUrl && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
              onClick={() => setShowImageModal(false)}
            >
              <div className="relative max-w-4xl max-h-[90vh] p-4">
                <button
                  onClick={() => setShowImageModal(false)}
                  className="absolute top-4 right-4 text-white hover:text-gray-300 z-10"
                >
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
                <img
                  src={post.imageUrl}
                  alt="Post image"
                  className="max-w-full max-h-[90vh] object-contain rounded-lg"
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
            </div>
          )}

          <div className="flex items-center gap-6 text-gray-500 dark:text-gray-400">
            <button
              onClick={handleShowComments}
              className="flex items-center gap-2 hover:text-ripple-dark dark:hover:text-ripple-light transition-colors"
            >
              <span>💬</span>
              <span>{post.commentsCount}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => onRetweet(post.id)}
                className={`flex items-center gap-2 transition-colors ${
                  post.isRetweeted
                    ? 'text-green-600 dark:text-green-400'
                    : 'hover:text-green-600 dark:hover:text-green-400'
                }`}
              >
                <span>🔄</span>
                <span>{post.retweetsCount}</span>
              </button>
              <QuotePostButton post={post} onQuoteCreated={onUpdate} />
            </div>

            <button
              onClick={() => onLike(post.id)}
              className={`flex items-center gap-2 transition-colors ${
                post.isLiked
                  ? 'text-red-600 dark:text-red-400'
                  : 'hover:text-red-600 dark:hover:text-red-400'
              }`}
            >
              <span>{post.isLiked ? '❤️' : '🤍'}</span>
              <span>{post.likesCount}</span>
            </button>
          </div>

          {showComments && (
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              {loadingComments ? (
                <div className="text-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-ripple-default mx-auto"></div>
                </div>
              ) : (
                <>
                  <form onSubmit={handleAddComment} className="mb-4">
                    <input
                      type="text"
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Write a comment..."
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-ripple-default focus:border-transparent"
                    />
                  </form>
                  <div className="space-y-3">
                    {comments.map((comment) => {
                      const author = comment.author || {}
                      const displayName = author.displayName || author.username || 'User'
                      const username = author.username || 'unknown'
                      const initial = displayName[0]?.toUpperCase() || 'U'
                      
                      return (
                        <div
                          key={comment.id}
                          className="flex gap-3 p-3 bg-gray-50 dark:bg-gray-900 rounded"
                        >
                          <div className="w-8 h-8 rounded-full bg-gradient-ripple flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
                            {initial}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-semibold text-gray-900 dark:text-white text-sm">
                                {displayName}
                              </span>
                              <span className="text-gray-500 dark:text-gray-400 text-xs">
                                @{username}
                              </span>
                            </div>
                            <p className="text-gray-700 dark:text-gray-300 text-sm">
                              {comment.content}
                            </p>
                          </div>
                        </div>
                      )
                    })}
                    {comments.length === 0 && (
                      <p className="text-center text-gray-500 dark:text-gray-400 text-sm py-4">
                        No comments yet. Be the first to comment!
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

