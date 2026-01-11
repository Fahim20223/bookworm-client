const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000/api'

class ApiClient {
  constructor() {
    this.baseURL = API_BASE_URL
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`
    
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    }

    if (options.body && typeof options.body === 'object') {
      config.body = JSON.stringify(options.body)
    }

    try {
      const response = await fetch(url, config)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong')
      }

      return data
    } catch (error) {
      throw error
    }
  }

  // Auth methods
  async login(credentials) {
    return this.request('/auth/login', {
      method: 'POST',
      body: credentials,
    })
  }

  async register(userData) {
    const formData = new FormData()
    Object.keys(userData).forEach(key => {
      formData.append(key, userData[key])
    })

    return fetch(`${this.baseURL}/auth/register`, {
      method: 'POST',
      body: formData,
    }).then(res => res.json())
  }

  // Books methods
  async getBooks(params = {}) {
    const searchParams = new URLSearchParams(params)
    return this.request(`/books?${searchParams}`)
  }

  async getBook(id) {
    return this.request(`/books/${id}`)
  }

  async createBook(bookData, token) {
    const formData = new FormData()
    Object.keys(bookData).forEach(key => {
      formData.append(key, bookData[key])
    })

    return fetch(`${this.baseURL}/books`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    }).then(res => res.json())
  }

  async updateBook(id, bookData, token) {
    const formData = new FormData()
    Object.keys(bookData).forEach(key => {
      formData.append(key, bookData[key])
    })

    return fetch(`${this.baseURL}/books/${id}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    }).then(res => res.json())
  }

  async deleteBook(id, token) {
    return this.request(`/books/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    })
  }

  async addToShelf(bookId, shelf, token) {
    return this.request(`/books/${bookId}/shelf`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: { shelf },
    })
  }

  async updateProgress(bookId, progress, token) {
    return this.request(`/books/${bookId}/progress`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: progress,
    })
  }

  async getRecommendations(token) {
    return this.request('/books/recommendations/for-me', {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    })
  }

  // Genres methods
  async getGenres() {
    return this.request('/genres')
  }

  async createGenre(genreData, token) {
    return this.request('/genres', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: genreData,
    })
  }

  async updateGenre(id, genreData, token) {
    return this.request(`/genres/${id}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: genreData,
    })
  }

  async deleteGenre(id, token) {
    return this.request(`/genres/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    })
  }

  // Reviews methods
  async getReviews(params = {}, token) {
    const searchParams = new URLSearchParams(params)
    return this.request(`/reviews?${searchParams}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    })
  }

  async createReview(reviewData, token) {
    return this.request('/reviews', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: reviewData,
    })
  }

  async updateReviewStatus(id, status, token) {
    return this.request(`/reviews/${id}/status`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: { status },
    })
  }

  async deleteReview(id, token) {
    return this.request(`/reviews/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    })
  }

  // Users methods
  async getUsers(params = {}, token) {
    const searchParams = new URLSearchParams(params)
    return this.request(`/users?${searchParams}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    })
  }

  async getUserLibrary(shelf, token) {
    const params = shelf ? `?shelf=${shelf}` : ''
    return this.request(`/users/library${params}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    })
  }

  async getUserStats(token) {
    return this.request('/users/stats', {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    })
  }

  async updateReadingGoal(target, token) {
    return this.request('/users/reading-goal', {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: { target },
    })
  }

  async updateUserRole(id, role, token) {
    return this.request(`/users/${id}/role`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: { role },
    })
  }

  async getActivityFeed(token) {
    return this.request('/users/activity-feed', {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    })
  }

  // Tutorials methods
  async getTutorials(params = {}, token) {
    const searchParams = new URLSearchParams(params)
    return this.request(`/tutorials?${searchParams}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    })
  }

  async getAdminTutorials(params = {}, token) {
    const searchParams = new URLSearchParams(params)
    return this.request(`/tutorials/admin?${searchParams}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    })
  }

  async createTutorial(tutorialData, token) {
    return this.request('/tutorials', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: tutorialData,
    })
  }

  async updateTutorial(id, tutorialData, token) {
    return this.request(`/tutorials/${id}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: tutorialData,
    })
  }

  async deleteTutorial(id, token) {
    return this.request(`/tutorials/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    })
  }

  async toggleTutorial(id, token) {
    return this.request(`/tutorials/${id}/toggle`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    })
  }
}

export const apiClient = new ApiClient()