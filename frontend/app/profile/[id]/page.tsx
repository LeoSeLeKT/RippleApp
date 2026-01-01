'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useAuthStore } from '@/store/authStore'
import api from '@/lib/api'
import Navbar from '@/components/Navbar'
import PostCard from '@/components/PostCard'
import FollowersModal from '@/components/FollowersModal'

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
  createdAt: string
  likesCount: number
  retweetsCount: number
  commentsCount: number
  isLiked: boolean
  isRetweeted: boolean
}

export default function UserProfilePage() {
  const router = useRouter()
  const params = useParams()
  const { user: currentUser, isAuthenticated } = useAuthStore()
  const [profile, setProfile] = useState<any>(null)
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [isFollowing, setIsFollowing] = useState(false)
  const [followersCount, setFollowersCount] = useState(0)
  const [followingCount, setFollowingCount] = useState(0)
  const [showFollowersModal, setShowFollowersModal] = useState(false)
  const [showFollowingModal, setShowFollowingModal] = useState(false)

  const userId = parseInt(params.id as string)

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }
    loadProfile()
  }, [isAuthenticated, router, params.id])

  const loadProfile = async () => {
    try {
      setLoading(true)
      const [profileRes, postsRes, followStatusRes] = await Promise.all([
        api.get(`/users/${userId}`),
        api.get('/posts', { params: { userId } }),
        api.get(`/follows/${userId}/status`),
      ])
      setProfile(profileRes.data)
      setPosts(postsRes.data.posts)
      setIsFollowing(followStatusRes.data.isFollowing)
      setFollowersCount(profileRes.data.followers?.length || 0)
      setFollowingCount(profileRes.data.following?.length || 0)
    } catch (error) {
      console.error('Error loading profile:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleFollow = async () => {
    try {
      if (isFollowing) {
        await api.delete(`/follows/${userId}`)
        setIsFollowing(false)
        setFollowersCount((prev) => prev - 1)
      } else {
        await api.post(`/follows/${userId}`)
        setIsFollowing(true)
        setFollowersCount((prev) => prev + 1)
      }
    } catch (error) {
      console.error('Error following/unfollowing:', error)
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
    loadProfile()
  }

  if (!isAuthenticated || loading) return null

  if (!profile) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="text-center py-12 text-gray-500 dark:text-gray-400">
            User not found
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700 mb-6">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 rounded-full bg-gradient-ripple flex items-center justify-center text-white text-3xl font-semibold">
              {profile?.avatar ? (
                <img
                  src={profile.avatar}
                  alt={profile.displayName}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                profile?.displayName[0].toUpperCase()
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h1 className="text-[26px] font-bold text-gray-900 dark:text-white mb-1">
                    {profile?.displayName || profile?.username}
                  </h1>
                  <p className="text-[15px] text-gray-500 dark:text-gray-400">
                    @{profile?.username}
                  </p>
                </div>
                {currentUser?.id !== userId && (
                  <button
                    onClick={handleFollow}
                    className={`px-6 py-2 rounded-md font-semibold transition-colors ${
                      isFollowing
                        ? 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-300 dark:hover:bg-gray-600'
                        : 'bg-gradient-to-r from-ripple-light to-ripple-dark hover:from-ripple-default hover:to-ripple-darker text-white'
                    }`}
                  >
                    {isFollowing ? 'Unfollow' : 'Follow'}
                  </button>
                )}
              </div>
              {profile?.bio && (
                <p className="text-[15px] text-gray-700 dark:text-gray-300 mb-4">{profile.bio}</p>
              )}
              {(profile?.currentStreak > 0 || profile?.longestStreak > 0) && (
                <div className="mb-4 p-3 bg-gradient-to-r from-ripple-light/20 to-ripple-dark/20 dark:from-ripple-light/10 dark:to-ripple-dark/10 rounded-lg border border-ripple-light/30">
                  <div className="flex items-center gap-4 text-sm">
                    <div>
                      <span className="text-gray-600 dark:text-gray-400">Current Streak:</span>
                      <span className="ml-2 font-bold text-ripple-dark dark:text-ripple-light">
                        {profile.currentStreak || 0} 🔥
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-600 dark:text-gray-400">Longest Streak:</span>
                      <span className="ml-2 font-bold text-ripple-dark dark:text-ripple-light">
                        {profile.longestStreak || 0} ⭐
                      </span>
                    </div>
                  </div>
                </div>
              )}
              <div className="flex gap-6 text-base">
                <div>
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {posts.length}
                  </span>
                  <span className="text-gray-500 dark:text-gray-400 ml-1">Posts</span>
                </div>
                <button
                  onClick={() => setShowFollowersModal(true)}
                  className="hover:opacity-80 transition-opacity cursor-pointer"
                >
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {followersCount}
                  </span>
                  <span className="text-gray-500 dark:text-gray-400 ml-1">Followers</span>
                </button>
                <button
                  onClick={() => setShowFollowingModal(true)}
                  className="hover:opacity-80 transition-opacity cursor-pointer"
                >
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {followingCount}
                  </span>
                  <span className="text-gray-500 dark:text-gray-400 ml-1">Following</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {posts.length === 0 ? (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
              No posts yet.
            </div>
          ) : (
            posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onLike={handleLike}
                onRetweet={handleRetweet}
                onDelete={handleDelete}
                onUpdate={handleUpdate}
                currentUserId={currentUser?.id}
              />
            ))
          )}
        </div>
      </div>
      <FollowersModal
        userId={userId}
        type="followers"
        isOpen={showFollowersModal}
        onClose={() => setShowFollowersModal(false)}
      />
      <FollowersModal
        userId={userId}
        type="following"
        isOpen={showFollowingModal}
        onClose={() => setShowFollowingModal(false)}
      />
    </div>
  )
}

