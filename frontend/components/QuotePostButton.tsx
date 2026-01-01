'use client'

import { useState } from 'react'
import { useAuthStore } from '@/store/authStore'
import api from '@/lib/api'

interface QuotePostButtonProps {
  post: {
    id: number
    content: string
    author: {
      id: number
      username: string
      displayName: string
    }
  }
  onQuoteCreated?: () => void
}

export default function QuotePostButton({ post, onQuoteCreated }: QuotePostButtonProps) {
  const { user } = useAuthStore()
  const [showQuoteModal, setShowQuoteModal] = useState(false)
  const [quoteContent, setQuoteContent] = useState('')
  const [loading, setLoading] = useState(false)

  const handleQuote = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!quoteContent.trim()) return

    setLoading(true)
    try {
      await api.post('/posts', {
        content: quoteContent,
        quotedPostId: post.id,
      })
      setQuoteContent('')
      setShowQuoteModal(false)
      if (onQuoteCreated) {
        onQuoteCreated()
      }
    } catch (error) {
      console.error('Error quoting post:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <button
        onClick={() => setShowQuoteModal(true)}
        className="flex items-center gap-2 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-gray-500 dark:text-gray-400"
      >
        <span>💬</span>
        <span>Quote</span>
      </button>

      {showQuoteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl mx-4 p-6 z-10">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Quote Ripple
            </h2>
            
            <div className="mb-4 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-full bg-gradient-ripple flex items-center justify-center text-white font-semibold">
                  {post.author.displayName[0].toUpperCase()}
                </div>
                <div>
                  <span className="font-semibold text-gray-900 dark:text-white text-sm">
                    {post.author.displayName}
                  </span>
                  <span className="text-gray-500 dark:text-gray-400 ml-2 text-sm">
                    @{post.author.username}
                  </span>
                </div>
              </div>
              <p className="text-gray-900 dark:text-white text-sm">{post.content}</p>
            </div>

            <form onSubmit={handleQuote}>
              <textarea
                value={quoteContent}
                onChange={(e) => setQuoteContent(e.target.value)}
                placeholder="Add a comment..."
                rows={4}
                maxLength={280}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-ripple-default focus:border-transparent resize-none mb-4"
              />
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {quoteContent.length}/280
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowQuoteModal(false)
                      setQuoteContent('')
                    }}
                    className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading || !quoteContent.trim()}
                    className="px-6 py-2 bg-gradient-to-r from-ripple-light to-ripple-dark hover:from-ripple-default hover:to-ripple-darker text-white font-semibold rounded-md transition-colors disabled:opacity-50"
                  >
                    {loading ? 'Quoting...' : 'Quote Ripple'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

