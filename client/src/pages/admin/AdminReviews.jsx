
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowUpRight,
  Star,
  MessageSquare,
  Search,
  RefreshCw,
  Store,
  ShieldCheck,
  Filter,
  Eye,
  EyeOff,
  CalendarDays,
  CheckCircle,
  Clock,
} from 'lucide-react'

import api from '../../services/api'

const AdminReviews = () => {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [ratingFilter, setRatingFilter] = useState('all')
  const [businessFilter, setBusinessFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sortOrder, setSortOrder] = useState('newest')
  const [updatingId, setUpdatingId] = useState(null)

  const fetchReviews = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/reviews/admin/all')

      setReviews(
        response.data.reviews ||
        response.data.data?.reviews ||
        []
      )
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load reviews.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReviews()
  }, [])

  const handleModeration = async (reviewId, currentStatus) => {
    const newStatus =
      currentStatus === 'hidden' ? 'visible' : 'hidden'

    setUpdatingId(reviewId)
    setError('')

    try {
      await api.patch(`/reviews/admin/${reviewId}/status`, {
        status: newStatus,
      })

      setReviews((previous) =>
        previous.map((review) =>
          review._id === reviewId
            ? { ...review, status: newStatus }
            : review
        )
      )
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update review status.'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  const businesses = useMemo(() => {
    const uniqueBusinesses = new Map()

    reviews.forEach((review) => {
      if (review.business?._id) {
        uniqueBusinesses.set(
          review.business._id,
          review.business.name
        )
      }
    })

    return Array.from(uniqueBusinesses, ([id, name]) => ({
      id,
      name,
    }))
  }, [reviews])

  const filteredReviews = useMemo(() => {
    let result = [...reviews]

    if (ratingFilter !== 'all') {
      result = result.filter(
        (review) => Number(review.rating) === Number(ratingFilter)
      )
    }

    if (businessFilter !== 'all') {
      result = result.filter(
        (review) => review.business?._id === businessFilter
      )
    }

    if (statusFilter !== 'all') {
      result = result.filter((review) => {
        const status = review.status || 'visible'
        return status === statusFilter
      })
    }

    if (search.trim()) {
      const term = search.toLowerCase()

      result = result.filter((review) =>
        [
          review.customerName,
          review.service,
          review.comment,
          review.business?.name,
          review.business?.city,
        ].some((value) =>
          String(value || '').toLowerCase().includes(term)
        )
      )
    }

    result.sort((a, b) => {
      const dateA = new Date(a.createdAt || 0).getTime()
      const dateB = new Date(b.createdAt || 0).getTime()

      return sortOrder === 'newest'
        ? dateB - dateA
        : dateA - dateB
    })

    return result
  }, [
    reviews,
    ratingFilter,
    businessFilter,
    statusFilter,
    search,
    sortOrder,
  ])

  const averageRating = reviews.length
    ? (
        reviews.reduce(
          (sum, review) => sum + Number(review.rating || 0),
          0
        ) / reviews.length
      ).toFixed(1)
    : '0.0'

  const visibleReviews = reviews.filter(
    (review) => (review.status || 'visible') === 'visible'
  ).length

  const hiddenReviews = reviews.length - visibleReviews

  const ratingDistribution = [5, 4, 3, 2, 1].map((rating) => {
    const count = reviews.filter(
      (review) => Number(review.rating) === rating
    ).length

    return {
      rating,
      count,
      percentage: reviews.length
        ? (count / reviews.length) * 100
        : 0,
    }
  })

  const clearFilters = () => {
    setSearch('')
    setRatingFilter('all')
    setBusinessFilter('all')
    setStatusFilter('all')
    setSortOrder('newest')
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <Link
              to="/admin/home"
              className="rounded-xl border border-slate-200 p-2.5 text-slate-600 transition hover:bg-slate-100"
              aria-label="Back to admin dashboard"
            >
              <ArrowLeft size={19} />
            </Link>

            <div>
              <Link
                to="/admin/home"
                className="text-lg font-extrabold text-indigo-600"
              >
                RateLoop<span className="text-slate-900">.</span>
              </Link>
              <p className="text-xs text-slate-400">
                Admin / Review Management
              </p>
            </div>
          </div>

          <Link
            to="/admin/businesses"
            className="hidden items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-600 sm:inline-flex"
          >
            <Store size={17} />
            Businesses
            <ArrowUpRight size={15} />
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[1500px] space-y-8 px-5 py-7 sm:px-8 sm:py-10">
        {/* Page Heading */}
        <section className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-600">
              <ShieldCheck size={14} />
              ADMIN MODERATION CENTER
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Customer Reviews
            </h1>

            <p className="mt-2 text-sm text-slate-500 sm:text-base">
              Monitor customer feedback and manage review visibility across RateLoop.
            </p>
          </div>

          <button
            onClick={fetchReviews}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={17}
              className={loading ? 'animate-spin' : ''}
            />
            Refresh Reviews
          </button>
        </section>

        {/* Error */}
        {error && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <span>{error}</span>
            <button
              onClick={fetchReviews}
              className="font-bold underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* Summary Cards */}
        <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              title: 'Total Reviews',
              value: reviews.length,
              description: 'All submitted customer reviews',
              icon: MessageSquare,
              color: 'bg-indigo-50 text-indigo-600',
            },
            {
              title: 'Average Rating',
              value: `${averageRating}/5`,
              description: 'Overall customer satisfaction',
              icon: Star,
              color: 'bg-amber-50 text-amber-600',
            },
            {
              title: 'Visible Reviews',
              value: visibleReviews,
              description: 'Currently shown to owners',
              icon: Eye,
              color: 'bg-emerald-50 text-emerald-600',
            },
            {
              title: 'Hidden Reviews',
              value: hiddenReviews,
              description: 'Hidden by administrator',
              icon: EyeOff,
              color: 'bg-red-50 text-red-600',
            },
          ].map((stat) => {
            const Icon = stat.icon

            return (
              <div
                key={stat.title}
                className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <div className={`rounded-xl p-3 ${stat.color}`}>
                    <Icon size={22} />
                  </div>
                  <ArrowUpRight
                    size={18}
                    className="text-slate-300"
                  />
                </div>

                <p className="mt-5 text-sm font-semibold text-slate-500">
                  {stat.title}
                </p>

                <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
                  {loading ? '...' : stat.value}
                </h2>

                <p className="mt-2 text-xs text-slate-400">
                  {stat.description}
                </p>
              </div>
            )
          })}
        </section>

        {/* Rating Distribution */}
        <section className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-amber-50 p-3 text-amber-500">
                <Star size={22} fill="currentColor" />
              </div>
              <div>
                <h2 className="font-extrabold text-slate-900">
                  Rating Distribution
                </h2>
                <p className="text-xs text-slate-500">
                  Customer ratings across all businesses
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {ratingDistribution.map((item) => (
                <div
                  key={item.rating}
                  className="flex items-center gap-3"
                >
                  <div className="flex w-12 shrink-0 items-center gap-1 text-sm font-bold text-slate-600">
                    {item.rating}
                    <Star
                      size={13}
                      className="fill-amber-400 text-amber-400"
                    />
                  </div>

                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-amber-400 transition-all"
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>

                  <span className="w-9 text-right text-xs font-semibold text-slate-500">
                    {item.count}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <Store size={22} />
              </div>
              <div>
                <h2 className="font-extrabold text-slate-900">
                  Review Coverage
                </h2>
                <p className="text-xs text-slate-500">
                  Businesses represented in customer feedback
                </p>
              </div>
            </div>

            <h3 className="text-4xl font-extrabold text-slate-900">
              {loading ? '...' : businesses.length}
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Businesses with at least one review
            </p>

            <div className="mt-6 flex items-center gap-3 rounded-xl bg-slate-50 p-4">
              <div className="rounded-lg bg-emerald-50 p-2.5 text-emerald-600">
                <CheckCircle size={20} />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800">
                  Moderation status
                </p>
                <p className="text-xs text-slate-500">
                  {visibleReviews} visible · {hiddenReviews} hidden
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Filters */}
        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center gap-2">
            <Filter size={19} className="text-indigo-600" />
            <h2 className="font-extrabold text-slate-900">
              Find and Filter Reviews
            </h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <div className="relative xl:col-span-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search reviews..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-3 text-sm outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
              />
            </div>

            <select
              value={businessFilter}
              onChange={(e) => setBusinessFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
            >
              <option value="all">All Businesses</option>
              {businesses.map((business) => (
                <option key={business.id} value={business.id}>
                  {business.name}
                </option>
              ))}
            </select>

            <select
              value={ratingFilter}
              onChange={(e) => setRatingFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
            >
              <option value="all">All Ratings</option>
              {[5, 4, 3, 2, 1].map((rating) => (
                <option key={rating} value={rating}>
                  {rating} Stars
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
            >
              <option value="all">All Statuses</option>
              <option value="visible">Visible</option>
              <option value="hidden">Hidden</option>
            </select>

            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-400">
              Showing {filteredReviews.length} of {reviews.length} reviews
            </p>

            <button
              onClick={clearFilters}
              className="text-sm font-bold text-indigo-600 transition hover:text-indigo-800"
            >
              Clear all filters
            </button>
          </div>
        </section>

        {/* Customer Feedback */}
        <section>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                Customer Feedback
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Review and moderate customer submissions.
              </p>
            </div>

            <span className="rounded-xl bg-indigo-50 px-3 py-2 text-sm font-bold text-indigo-600">
              {filteredReviews.length} Results
            </span>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-slate-100 bg-white py-20 text-center">
              <RefreshCw
                size={30}
                className="mx-auto animate-spin text-indigo-600"
              />
              <p className="mt-4 text-sm text-slate-500">
                Loading customer reviews...
              </p>
            </div>
          ) : filteredReviews.length === 0 ? (
            <div className="rounded-2xl border border-slate-100 bg-white px-6 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <MessageSquare size={30} />
              </div>

              <h3 className="mt-5 font-bold text-slate-800">
                No reviews found
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Try changing your search or filters.
              </p>

              <button
                onClick={clearFilters}
                className="mt-5 font-bold text-indigo-600 hover:text-indigo-800"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredReviews.map((review) => {
                const isHidden = review.status === 'hidden'
                const isUpdating = updatingId === review._id

                return (
                  <article
                    key={review._id}
                    className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6"
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-600">
                            {review.business?.name || 'Unknown Business'}
                          </span>

                          {review.business?.city && (
                            <span className="text-xs text-slate-400">
                              {review.business.city}
                            </span>
                          )}
                        </div>

                        <h3 className="mt-4 text-lg font-extrabold text-slate-900">
                          {review.customerName || 'Anonymous Customer'}
                        </h3>

                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                size={17}
                                className={
                                  star <= Number(review.rating)
                                    ? 'fill-amber-400 text-amber-400'
                                    : 'text-slate-200'
                                }
                              />
                            ))}
                          </div>

                          <span className="text-sm font-bold text-slate-700">
                            {review.rating}/5
                          </span>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2 self-start rounded-xl bg-slate-50 px-3 py-2 text-xs font-medium text-slate-500">
                        <CalendarDays size={14} />
                        {review.createdAt
                          ? new Date(review.createdAt).toLocaleString()
                          : 'Date unavailable'}
                      </div>
                    </div>

                    {review.service && (
                      <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-violet-50 px-3 py-2 text-xs font-semibold text-violet-700">
                        <CheckCircle size={14} />
                        Service: {review.service}
                      </div>
                    )}

                    <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7 text-slate-600">
                      {review.comment || 'No written comment provided.'}
                    </p>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                      <span
                        className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold ${
                          isHidden
                            ? 'bg-red-50 text-red-700'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {isHidden ? (
                          <EyeOff size={14} />
                        ) : (
                          <Eye size={14} />
                        )}
                        {isHidden ? 'Hidden' : 'Visible'}
                      </span>

                      <button
                        onClick={() =>
                          handleModeration(
                            review._id,
                            review.status || 'visible'
                          )
                        }
                        disabled={isUpdating}
                        className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                          isHidden
                            ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                            : 'bg-red-50 text-red-600 hover:bg-red-100'
                        }`}
                      >
                        {isUpdating ? (
                          <RefreshCw size={15} className="animate-spin" />
                        ) : isHidden ? (
                          <Eye size={15} />
                        ) : (
                          <EyeOff size={15} />
                        )}

                        {isUpdating
                          ? 'Updating...'
                          : isHidden
                            ? 'Restore Review'
                            : 'Hide Review'}
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>

        {/* Footer */}
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 py-6 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} RateLoop. All rights reserved.</p>

          <Link
            to="/admin/home"
            className="inline-flex items-center gap-2 font-semibold text-indigo-600 hover:text-indigo-800"
          >
            <ArrowLeft size={14} />
            Back to Admin Dashboard
          </Link>
        </footer>
      </main>
    </div>
  )
}

export default AdminReviews
