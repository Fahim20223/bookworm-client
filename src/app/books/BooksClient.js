'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import BookCard from '@/components/BookCard'
import { apiClient } from '@/lib/api'

export default function BooksClient() {
  const { data: session } = useSession()
  const [books, setBooks] = useState([])
  const [genres, setGenres] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    search: '',
    genre: '',
    minRating: '',
    maxRating: '',
    sortBy: 'createdAt',
    sortOrder: 'desc'
  })
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    total: 0
  })

  useEffect(() => {
    fetchGenres()
  }, [])

  useEffect(() => {
    fetchBooks()
  }, [filters, pagination.currentPage])

  const fetchGenres = async () => {
    try {
      const response = await apiClient.getGenres()
      setGenres(response.genres)
    } catch (error) {
      console.error('Fetch genres error:', error)
    }
  }

  const fetchBooks = async () => {
    try {
      setLoading(true)
      const params = {
        page: pagination.currentPage,
        limit: 12,
        ...filters
      }
      
      // Remove empty filters
      Object.keys(params).forEach(key => {
        if (params[key] === '') {
          delete params[key]
        }
      })

      const response = await apiClient.getBooks(params)
      setBooks(response.books)
      setPagination({
        currentPage: response.currentPage,
        totalPages: response.totalPages,
        total: response.total
      })
    } catch (error) {
      console.error('Fetch books error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
    setPagination(prev => ({ ...prev, currentPage: 1 }))
  }

  const handleAddToShelf = async (bookId, shelf) => {
    try {
      await apiClient.addToShelf(bookId, shelf, session.accessToken)
      // Show success message or update UI
    } catch (error) {
      console.error('Add to shelf error:', error)
    }
  }

  const handlePageChange = (page) => {
    setPagination(prev => ({ ...prev, currentPage: page }))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen bg-base-200">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <div className="lg:w-1/4">
            <div className="card bg-base-100 shadow-xl sticky top-4">
              <div className="card-body">
                <h2 className="card-title">Filters</h2>
                
                {/* Search */}
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Search</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Search books..."
                    className="input input-bordered"
                    value={filters.search}
                    onChange={(e) => handleFilterChange('search', e.target.value)}
                  />
                </div>

                {/* Genre Filter */}
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Genre</span>
                  </label>
                  <select
                    className="select select-bordered"
                    value={filters.genre}
                    onChange={(e) => handleFilterChange('genre', e.target.value)}
                  >
                    <option value="">All Genres</option>
                    {genres.map((genre) => (
                      <option key={genre._id} value={genre._id}>
                        {genre.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Rating Filter */}
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Minimum Rating</span>
                  </label>
                  <select
                    className="select select-bordered"
                    value={filters.minRating}
                    onChange={(e) => handleFilterChange('minRating', e.target.value)}
                  >
                    <option value="">Any Rating</option>
                    <option value="1">1+ Stars</option>
                    <option value="2">2+ Stars</option>
                    <option value="3">3+ Stars</option>
                    <option value="4">4+ Stars</option>
                    <option value="5">5 Stars</option>
                  </select>
                </div>

                {/* Sort */}
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Sort By</span>
                  </label>
                  <select
                    className="select select-bordered"
                    value={`${filters.sortBy}-${filters.sortOrder}`}
                    onChange={(e) => {
                      const [sortBy, sortOrder] = e.target.value.split('-')
                      handleFilterChange('sortBy', sortBy)
                      handleFilterChange('sortOrder', sortOrder)
                    }}
                  >
                    <option value="createdAt-desc">Newest First</option>
                    <option value="createdAt-asc">Oldest First</option>
                    <option value="averageRating-desc">Highest Rated</option>
                    <option value="averageRating-asc">Lowest Rated</option>
                    <option value="title-asc">Title A-Z</option>
                    <option value="title-desc">Title Z-A</option>
                  </select>
                </div>

                {/* Clear Filters */}
                <button
                  className="btn btn-outline btn-sm mt-4"
                  onClick={() => {
                    setFilters({
                      search: '',
                      genre: '',
                      minRating: '',
                      maxRating: '',
                      sortBy: 'createdAt',
                      sortOrder: 'desc'
                    })
                  }}
                >
                  Clear Filters
                </button>
              </div>
            </div>
          </div>

          {/* Books Grid */}
          <div className="lg:w-3/4">
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-3xl font-bold">Browse Books</h1>
              <div className="text-sm text-neutral/70">
                {pagination.total} books found
              </div>
            </div>

            {loading ? (
              <div className="flex justify-center items-center h-96">
                <span className="loading loading-spinner loading-lg"></span>
              </div>
            ) : books.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">📚</div>
                <h3 className="text-xl font-semibold mb-2">No books found</h3>
                <p className="text-neutral/70">Try adjusting your filters</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {books.map((book) => (
                    <BookCard 
                      key={book._id} 
                      book={book} 
                      onAddToShelf={handleAddToShelf}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                  <div className="flex justify-center mt-8">
                    <div className="join">
                      <button
                        className="join-item btn"
                        disabled={pagination.currentPage === 1}
                        onClick={() => handlePageChange(pagination.currentPage - 1)}
                      >
                        «
                      </button>
                      
                      {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
                        .filter(page => 
                          page === 1 || 
                          page === pagination.totalPages || 
                          Math.abs(page - pagination.currentPage) <= 2
                        )
                        .map((page, index, array) => (
                          <div key={page}>
                            {index > 0 && array[index - 1] !== page - 1 && (
                              <button className="join-item btn btn-disabled">...</button>
                            )}
                            <button
                              className={`join-item btn ${
                                pagination.currentPage === page ? 'btn-active' : ''
                              }`}
                              onClick={() => handlePageChange(page)}
                            >
                              {page}
                            </button>
                          </div>
                        ))}
                      
                      <button
                        className="join-item btn"
                        disabled={pagination.currentPage === pagination.totalPages}
                        onClick={() => handlePageChange(pagination.currentPage + 1)}
                      >
                        »
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}