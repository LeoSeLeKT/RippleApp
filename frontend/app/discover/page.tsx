'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/authStore'
import api from '@/lib/api'
import Navbar from '@/components/Navbar'

interface User {
  id: number
  username: string
  displayName: string
  bio?: string
  avatar?: string
}

export default function DiscoverPage() {
  const router = useRouter()
  const { user: currentUser, isAuthenticated } = useAuthStore()
  const [searchQuery, setSearchQuery] = useState('')
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(false)
  const [followingStatus, setFollowingStatus] = useState<Record<number, boolean>>({})

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }
  }, [isAuthenticated, router])

  useEffect(() => {
    const searchUsers = async () => {
      if (!searchQuery.trim()) {
        setUsers([])
        return
      }

      setLoading(true)
      try {
        const response = await api.get('/users/search', {
          params: { q: searchQuery },
        })
        setUsers(response.data)
        
        const statusPromises = response.data.map(async (user: User) => {
          try {
            const statusRes = await api.get(`/follows/${user.id}/status`)
            return { userId: user.id, isFollowing: statusRes.data.isFollowing }
          } catch {
            return { userId: user.id, isFollowing: false }
          }
        })
        
        const statuses = await Promise.all(statusPromises)
        const statusMap: Record<number, boolean> = {}
        statuses.forEach(({ userId, isFollowing }) => {
          statusMap[userId] = isFollowing
        })
        setFollowingStatus(statusMap)
      } catch (error) {
        console.error('Error searching users:', error)
      } finally {
        setLoading(false)
      }
    }

    const debounceTimer = setTimeout(searchUsers, 300)
    return () => clearTimeout(debounceTimer)
  }, [searchQuery])

  const handleFollow = async (userId: number) => {
    try {
      const isFollowing = followingStatus[userId]
      if (isFollowing) {
        await api.delete(`/follows/${userId}`)
        setFollowingStatus((prev) => ({ ...prev, [userId]: false }))
      } else {
        await api.post(`/follows/${userId}`)
        setFollowingStatus((prev) => ({ ...prev, [userId]: true }))
      }
    } catch (error) {
      console.error('Error following/unfollowing:', error)
    }
  }

  if (!isAuthenticated) return null

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Discover People
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Search for users to follow and connect with
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700 mb-6">
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by username or display name..."
              className="w-full px-4 py-3 pl-12 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-ripple-default focus:border-transparent"
            />
            <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
              🔍
            </div>
          </div>
        </div>

        {loading && (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-ripple-default mx-auto"></div>
          </div>
        )}

        {!loading && searchQuery.trim() && users.length === 0 && (
          <div className="text-center py-12 text-gray-500 dark:text-gray-400">
            No users found matching "{searchQuery}"
          </div>
        )}

        {!loading && users.length > 0 && (
          <div className="space-y-4">
            {users.map((user) => (
              <div
                key={user.id}
                className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 flex-1">
                    <div
                      className="w-16 h-16 rounded-full bg-gradient-ripple flex items-center justify-center text-white text-xl font-semibold cursor-pointer hover:opacity-90 transition-opacity"
                      onClick={() => router.push(`/profile/${user.id}`)}
                    >
                      {user.avatar ? (
                        <img
                          src={user.avatar}
                          alt={user.displayName}
                          className="w-full h-full rounded-full object-cover"
                        />
                      ) : (
                        user.displayName[0].toUpperCase()
                      )}
                    </div>
                    <div className="flex-1">
                      <h3
                        className="text-lg font-semibold text-gray-900 dark:text-white cursor-pointer hover:text-ripple-dark dark:hover:text-ripple-light transition-colors"
                        onClick={() => router.push(`/profile/${user.id}`)}
                      >
                        {user.displayName}
                      </h3>
                      <p className="text-gray-500 dark:text-gray-400">
                        @{user.username}
                      </p>
                      {user.bio && (
                        <p className="text-gray-700 dark:text-gray-300 mt-2 text-sm">
                          {user.bio}
                        </p>
                      )}
                    </div>
                  </div>
                  {currentUser?.id !== user.id && (
                    <button
                      onClick={() => handleFollow(user.id)}
                      className={`px-6 py-2 rounded-md font-semibold transition-colors ${
                        followingStatus[user.id]
                          ? 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-300 dark:hover:bg-gray-600'
                          : 'bg-gradient-to-r from-ripple-light to-ripple-dark hover:from-ripple-default hover:to-ripple-darker text-white'
                      }`}
                    >
                      {followingStatus[user.id] ? 'Unfollow' : 'Follow'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && !searchQuery.trim() && (
          <div className="text-center py-12 text-gray-500 dark:text-gray-400">
            Start typing to search for users...
          </div>
        )}
      </div>
    </div>
  )
}

