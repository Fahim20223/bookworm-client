'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import BookCard from '@/components/BookCard'
import { apiClient } from '@/lib/api'

export default function LibraryClient() {
  const { data: session } = useSession()
  const [library, setLibrary] = useState({
    wantToRead: [],
    currentlyReading: [],
    read: []
  })
  const [stats, setStats] = useState(null)
  const [recommendations, setRecommendations] = useState([])
  const [activeTab, setActiveTab] = useState('dashboard')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (session?.accessToken) {
      fetchLibraryData()
    }
  }, [session])

  const fetchLibraryData = async () => {
    try {
      setLoading(true)
      const [libraryRes, statsRes, recommendationsRes] = await Promise.all([
        apiClient.getUserLibrary(null, session.accessToken),
        apiClient.getUserStats(session.accessToken),
        apiClient.getRecommendations(session.accessToken)
      ])

      setLibrary(libraryRes.library)
      setStats(statsRes.stats)
      setRecommendations(recommendationsRes.recommendations || [])
    } catch (error) {
      setError('Failed to load library data')
      console.error('Library fetch error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddToShelf = async (bookId, shelf) => {
    try {
      await apiClient.addToShelf(bookId, shelf, session.accessToken)
      fetchLibraryData() // Refresh data
    } catch (error) {
      console.error('Add to shelf error:', error)
    }
  }

  const updateReadingGoal = async (target) => {
    try {
      await apiClient.updateReadingGoal(target, session.accessToken)
      fetchLibraryData() // Refresh stats
    } catch (error) {
      console.error('Update reading goal error:', error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-base-200">
        <Navbar />
        <div className="flex justify-center items-center h-96">
          <span className="loading loading-spinner loading-lg"></span>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-base-200">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        {/* Tabs */}
        <div className="tabs tabs-boxed mb-8">
          <button 
            className={`tab ${activeTab === 'dashboard' ? 'tab-active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            Dashboard
          </button>
          <button 
            className={`tab ${activeTab === 'wantToRead' ? 'tab-active' : ''}`}
            onClick={() => setActiveTab('wantToRead')}
          >
            Want to Read ({library.wantToRead.length})
          </button>
          <button 
            className={`tab ${activeTab === 'currentlyReading' ? 'tab-active' : ''}`}
            onClick={() => setActiveTab('currentlyReading')}
          >
            Currently Reading ({library.currentlyReading.length})
          </button>
          <button 
            className={`tab ${activeTab === 'read' ? 'tab-active' : ''}`}
            onClick={() => setActiveTab('read')}
          >
            Read ({library.read.length})
          </button>
        </div>

        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            {/* Reading Goal */}
            {stats && (
              <div className="card bg-base-100 shadow-xl">
                <div className="card-body">
                  <h2 className="card-title">Reading Goal {stats.readingGoal.year}</h2>
                  <div className="flex items-center space-x-4">
                    <div className="radial-progress text-primary" 
                         style={{"--value": stats.readingGoal.percentage}}>
                      {stats.readingGoal.percentage}%
                    </div>
                    <div>
                      <p className="text-lg font-semibold">
                        {stats.readingGoal.completed} / {stats.readingGoal.target} books
                      </p>
                      <p className="text-sm text-neutral/70">
                        {stats.readingGoal.target - stats.readingGoal.completed} books to go!
                      </p>
                    </div>
                  </div>
                  <div className="card-actions">
                    <button 
                      className="btn btn-primary btn-sm"
                      onClick={() => {
                        const newTarget = prompt('Enter new reading goal:', stats.readingGoal.target)
                        if (newTarget && !isNaN(newTarget)) {
                          updateReadingGoal(parseInt(newTarget))
                        }
                      }}
                    >
                      Update Goal
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Stats Cards */}
            {stats && (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="stat bg-base-100 rounded-lg shadow">
                  <div className="stat-title">Total Books</div>
                  <div className="stat-value text-primary">{stats.totalBooks}</div>
                </div>
                <div className="stat bg-base-100 rounded-lg shadow">
                  <div className="stat-title">Books Read</div>
                  <div className="stat-value text-success">{stats.booksRead}</div>
                </div>
                <div className="stat bg-base-100 rounded-lg shadow">
                  <div className="stat-title">Currently Reading</div>
                  <div className="stat-value text-warning">{stats.booksReading}</div>
                </div>
                <div className="stat bg-base-100 rounded-lg shadow">
                  <div className="stat-title">Total Pages</div>
                  <div className="stat-value text-accent">{stats.totalPages.toLocaleString()}</div>
                </div>
              </div>
            )}

            {/* Recommendations */}
            {recommendations.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold mb-6">Recommended for You</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {recommendations.slice(0, 8).map((book) => (
                    <BookCard 
                      key={book._id} 
                      book={book} 
                      onAddToShelf={handleAddToShelf}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Shelf Tabs */}
        {activeTab !== 'dashboard' && (
          <div>
            <h2 className="text-2xl font-bold mb-6 capitalize">
              {activeTab.replace(/([A-Z])/g, ' $1').trim()}
            </h2>
            
            {library[activeTab].length === 0 ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">📚</div>
                <h3 className="text-xl font-semibold mb-2">No books in this shelf yet</h3>
                <p className="text-neutral/70 mb-4">
                  Start building your library by browsing our collection
                </p>
                <a href="/books" className="btn btn-primary">Browse Books</a>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {library[activeTab].map((userBook) => (
                  <div key={userBook._id} className="relative">
                    <BookCard 
                      book={userBook.book} 
                      showActions={false}
                    />
                    {activeTab === 'currentlyReading' && (
                      <div className="mt-2">
                        <div className="flex justify-between text-sm mb-1">
                          <span>Progress</span>
                          <span>{userBook.progress.percentage}%</span>
                        </div>
                        <progress 
                          className="progress progress-primary w-full" 
                          value={userBook.progress.percentage} 
                          max="100"
                        ></progress>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <Footer />
    </div>
  )
}