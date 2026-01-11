import Image from 'next/image'
import Link from 'next/link'

export default function BookCard({ book, showActions = true, onAddToShelf }) {
  const renderStars = (rating) => {
    const stars = []
    const fullStars = Math.floor(rating)
    const hasHalfStar = rating % 1 !== 0

    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <svg key={i} className="w-4 h-4 fill-current text-yellow-500" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
        </svg>
      )
    }

    if (hasHalfStar) {
      stars.push(
        <svg key="half" className="w-4 h-4 fill-current text-yellow-500" viewBox="0 0 20 20">
          <defs>
            <linearGradient id="half">
              <stop offset="50%" stopColor="currentColor"/>
              <stop offset="50%" stopColor="transparent"/>
            </linearGradient>
          </defs>
          <path fill="url(#half)" d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
        </svg>
      )
    }

    // Fill remaining stars with empty ones
    for (let i = stars.length; i < 5; i++) {
      stars.push(
        <svg key={i} className="w-4 h-4 fill-current text-gray-300" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
        </svg>
      )
    }

    return stars
  }

  return (
    <div className="card bg-base-100 shadow-xl book-card">
      <figure className="px-4 pt-4">
        <Image
          src={book.coverImage || '/placeholder-book.jpg'}
          alt={book.title}
          width={200}
          height={300}
          className="rounded-xl object-cover h-64 w-full"
        />
      </figure>
      <div className="card-body">
        <h2 className="card-title text-lg">
          {book.title}
          {book.publishedYear && (
            <div className="badge badge-secondary">{book.publishedYear}</div>
          )}
        </h2>
        <p className="text-sm text-neutral/70">by {book.author}</p>
        
        {book.genre && (
          <div className="badge badge-outline">{book.genre.name}</div>
        )}

        <div className="flex items-center space-x-2 mt-2">
          <div className="flex items-center">
            {renderStars(book.averageRating || 0)}
          </div>
          <span className="text-sm text-neutral/70">
            {book.averageRating ? book.averageRating.toFixed(1) : '0.0'} 
            ({book.ratingsCount || 0})
          </span>
        </div>

        <p className="text-sm text-neutral/70 line-clamp-3">
          {book.description}
        </p>

        {showActions && (
          <div className="card-actions justify-end mt-4">
            <div className="dropdown dropdown-end">
              <div tabIndex={0} role="button" className="btn btn-primary btn-sm">
                Add to Shelf
              </div>
              <ul tabIndex={0} className="dropdown-content z-[1] menu p-2 shadow bg-base-100 rounded-box w-52">
                <li>
                  <button onClick={() => onAddToShelf?.(book._id, 'wantToRead')}>
                    Want to Read
                  </button>
                </li>
                <li>
                  <button onClick={() => onAddToShelf?.(book._id, 'currentlyReading')}>
                    Currently Reading
                  </button>
                </li>
                <li>
                  <button onClick={() => onAddToShelf?.(book._id, 'read')}>
                    Read
                  </button>
                </li>
              </ul>
            </div>
            <Link href={`/books/${book._id}`} className="btn btn-outline btn-sm">
              Details
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}