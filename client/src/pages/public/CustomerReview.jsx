
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  Star,
  Send,
  CheckCircle,
  MessageCircle,
  Store,
  ShieldCheck,
  RefreshCw,
  AlertCircle,
  Heart,
} from 'lucide-react'

import api from '../../services/api'

const CustomerReview = () => {
  const { qrCodeId } = useParams()

  const [business, setBusiness] = useState(null)
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)

  const [form, setForm] = useState({
  customerName: '',
  customerPhone: '',
  service: '',
  comment: '',
})

  const [review, setReview] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [unavailable, setUnavailable] = useState(false)
  const [whatsappOpened, setWhatsappOpened] = useState(false)

  useEffect(() => {
    let cancelled = false

    const fetchBusiness = async () => {
      try {
        setLoading(true)
        setError('')
        setUnavailable(false)
        setBusiness(null)

        const response = await api.get(
          `/reviews/business/${qrCodeId}`
        )

        if (!cancelled) {
          setBusiness(response.data.business)
        }
      } catch (err) {
        if (!cancelled) {
          const isUnavailable =
            err.response?.data?.unavailable === true ||
            err.response?.status === 403 ||
            err.response?.status === 404

          if (isUnavailable) {
            setUnavailable(true)
            setError(
              err.response?.data?.message ||
              'This business is currently not accepting reviews.'
            )
          } else {
            setError(
              err.response?.data?.message ||
              'Unable to connect. Please try again later.'
            )
          }
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchBusiness()

    return () => {
      cancelled = true
    }
  }, [qrCodeId])

  const handleChange = (e) => {
    const { name, value } = e.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))

    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (rating < 1 || rating > 5) {
      setError('Please select a star rating before submitting.')
      return
    }

    if (!form.customerName.trim()) {
      setError('Please enter your name.')
      return
    }

    // if (!form.customerPhone.trim()) {
    //   setError('Please enter your phone number.')
    //   return
    // }

    if (!form.comment.trim()) {
      setError('Please share your feedback.')
      return
    }

    setSubmitting(true)

    try {
      const response = await api.post(
        `/reviews/${qrCodeId}`,
        {
          ...form,
          customerName: form.customerName.trim(),
          service: form.service.trim(),
          comment: form.comment.trim(),
          rating,
        }
      )

      setReview(response.data)
    } catch (err) {
      const isUnavailable =
        err.response?.data?.unavailable === true ||
        err.response?.status === 403 ||
        err.response?.status === 404

      if (isUnavailable) {
        setUnavailable(true)
        setBusiness(null)
        setError(
          err.response?.data?.message ||
          'This business is currently not accepting reviews.'
        )
      } else {
        setError(
          err.response?.data?.message ||
          'Unable to submit your review. Please try again.'
        )
      }
    } finally {
      setSubmitting(false)
    }
  }

  const sendWhatsApp = () => {
    if (!review?.whatsappNumber) {
      setError('WhatsApp number is unavailable for this business.')
      return
    }

    const message = [
      `New Customer Review - ${review.businessName}`,
      '',
      `Customer: ${review.review.customerName}`,
      `Contact: ${review.review.customerPhone || 'Not provided'}`,
      `Rating: ${'⭐'.repeat(review.review.rating)} (${review.review.rating}/5)`,
      `Service: ${review.review.service || 'Not specified'}`,
      `Feedback: ${review.review.comment}`,
    ].join('\n')

    const url =
      `https://wa.me/${review.whatsappNumber}?text=${encodeURIComponent(message)}`

    const opened = window.open(
      url,
      '_blank',
      'noopener,noreferrer'
    )

    if (opened) {
      setWhatsappOpened(true)
    } else {
      setError('WhatsApp could not be opened. Please allow pop-ups and try again.')
    }
  }

  const ratingLabels = {
    1: 'Poor',
    2: 'Fair',
    3: 'Good',
    4: 'Very Good',
    5: 'Excellent',
  }

  // Loading
  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-50 p-5">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <RefreshCw size={30} className="animate-spin" />
          </div>

          <h2 className="mt-5 text-lg font-bold text-slate-800">
            Loading Business
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Preparing your review experience...
          </p>
        </div>
      </div>
    )
  }

  // Business unavailable or QR code invalid
  if (!business) {
    return (
      <div className="relative grid min-h-screen place-items-center overflow-hidden bg-gradient-to-br from-indigo-50 via-slate-50 to-violet-50 p-5">

        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-indigo-100/70 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-violet-100/70 blur-3xl" />

        <div className="relative w-full max-w-md rounded-3xl border border-slate-100 bg-white p-8 text-center shadow-2xl shadow-indigo-100/70">

          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-amber-50 text-amber-600">
            {unavailable ? (
              <Store size={38} />
            ) : (
              <AlertCircle size={38} />
            )}
          </div>

          <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-amber-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-amber-700">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            {unavailable ? 'Not accepting reviews' : 'QR code unavailable'}
          </div>

          <h1 className="mt-5 text-2xl font-extrabold text-slate-900">
            {unavailable
              ? 'Business Temporarily Unavailable'
              : 'Business Not Found'}
          </h1>

          <p className="mt-4 text-sm leading-7 text-slate-500">
            {unavailable
              ? 'This business is currently not accepting reviews. Please contact the business owner for more information.'
              : error || 'This QR code is invalid. Please check the QR code and try again.'}
          </p>

          <div className="mt-7 rounded-2xl bg-slate-50 p-4">
            <p className="text-sm font-semibold text-slate-700">
              Thank you for visiting!
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Powered by RateLoop
            </p>
          </div>

        </div>
      </div>
    )
  }

  // Thank You Screen
  if (review) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-violet-50 p-4 sm:p-6">
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-indigo-100/70 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-violet-100/70 blur-3xl" />

        <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-slate-100 bg-white p-7 text-center shadow-2xl shadow-indigo-100 sm:p-9">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle size={48} />
          </div>

          <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
            <Heart size={13} />
            REVIEW SUBMITTED
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">
            Thank You!
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-500">
            Your feedback has been saved successfully. We appreciate you
            taking the time to share your experience.
          </p>

          <div className="mt-7 rounded-2xl border border-slate-100 bg-slate-50 p-5 text-left">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600">
                <Store size={21} />
              </div>

              <div>
                <h3 className="font-extrabold text-slate-900">
                  {review.businessName}
                </h3>
                <p className="text-xs text-slate-400">
                  Your submitted review
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  size={21}
                  className={
                    star <= Number(review.review.rating)
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-slate-200'
                  }
                />
              ))}

              <span className="ml-2 text-sm font-bold text-slate-700">
                {review.review.rating}/5
              </span>
            </div>

            <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
              {review.review.comment}
            </p>
          </div>

          <button
            onClick={sendWhatsApp}
            className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-4 font-bold text-white shadow-lg shadow-emerald-100 transition hover:bg-emerald-700"
          >
            <MessageCircle size={21} />
            {whatsappOpened ? 'Open WhatsApp Again' : 'Send Review on WhatsApp'}
          </button>

          <p className="mt-3 text-xs leading-5 text-slate-400">
            WhatsApp will open with your review message prepared.
            Please tap Send to deliver it to the business.
          </p>

          <p className="mt-7 text-xs font-semibold text-slate-400">
            Powered by RateLoop
          </p>
        </div>
      </div>
    )
  }

  // Review Form
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-indigo-50 via-slate-50 to-violet-50 px-4 py-8 sm:px-6 sm:py-12">
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-indigo-100/70 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-violet-100/70 blur-3xl" />

      <main className="relative mx-auto max-w-xl">
        {/* Brand */}
        <div className="mb-6 text-center">
          <p className="text-xl font-extrabold tracking-tight text-indigo-600">
            RateLoop<span className="text-slate-900">.</span>
          </p>
          <p className="mt-1 text-xs font-medium text-slate-400">
            CUSTOMER FEEDBACK EXPERIENCE
          </p>
        </div>

        <section className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-2xl shadow-indigo-100/70">
          {/* Business Header */}
          <div className="bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-600 px-6 py-8 text-center text-white sm:px-9">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/15">
              <Store size={31} />
            </div>

            <h1 className="mt-5 text-2xl font-extrabold sm:text-3xl">
              {business.name}
            </h1>

            <p className="mt-2 text-sm text-indigo-100">
              {[business.category, business.city]
                .filter(Boolean)
                .join(' · ')}
            </p>

            {business.description && (
              <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-indigo-100">
                {business.description}
              </p>
            )}
          </div>

          <div className="p-6 sm:p-9">
            {/* Heading */}
            <div className="text-center">
              <h2 className="text-2xl font-extrabold text-slate-900">
                How Was Your Experience?
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Your honest feedback helps us improve our service.
              </p>
            </div>

            {/* Error */}
            {error && (
              <div
                role="alert"
                className="mt-6 flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-3.5 text-sm text-red-700"
              >
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {/* Rating */}
              <div className="mt-8 rounded-2xl bg-slate-50 p-5 text-center">
                <p className="text-sm font-bold text-slate-700">
                  Rate Your Experience
                </p>

                <div className="mt-5 flex justify-center gap-2 sm:gap-3">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = star <= (hoverRating || rating)

                    return (
                      <button
                        key={star}
                        type="button"
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        onFocus={() => setHoverRating(star)}
                        onBlur={() => setHoverRating(0)}
                        onClick={() => setRating(star)}
                        aria-label={`Rate ${star} out of 5 stars`}
                        aria-pressed={rating === star}
                        className="rounded-lg p-1 transition duration-150 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-amber-400"
                      >
                        <Star
                          size={35}
                          fill={active ? '#FBBF24' : 'transparent'}
                          color={active ? '#F59E0B' : '#CBD5E1'}
                          strokeWidth={1.8}
                        />
                      </button>
                    )
                  })}
                </div>

                <p className="mt-3 text-sm font-bold text-amber-600">
                  {rating
                    ? ratingLabels[rating]
                    : 'Tap a star to give your rating'}
                </p>
              </div>

              {/* Form Fields */}
              <div className="mt-7 space-y-5">
                <div>
                  <label
                    htmlFor="customerName"
                    className="mb-2 block text-sm font-bold text-slate-700"
                  >
                    Your Name <span className="text-red-500">*</span>
                  </label>

                  <input
                    id="customerName"
                    name="customerName"
                    value={form.customerName}
                    onChange={handleChange}
                    maxLength={80}
                    autoComplete="name"
                    required
                    placeholder="Enter your full name"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                  />
                </div>

                <div>
                  <label
                    htmlFor="customerPhone"
                    className="mb-2 block text-sm font-bold text-slate-700"
                  >
                    Contact Number
                    <span className="ml-2 text-xs font-normal text-slate-400">
                      Optional
                    </span>
                  </label>

                  <input
                    id="customerPhone"
                    name="customerPhone"
                    type="tel"
                    value={form.customerPhone}
                    onChange={handleChange}
                    maxLength={20}
                    autoComplete="tel"
                    placeholder="Enter your contact number"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                  />
                </div>

                <div>
                  <label
                    htmlFor="service"
                    className="mb-2 block text-sm font-bold text-slate-700"
                  >
                    Service Received
                    <span className="ml-2 text-xs font-normal text-slate-400">
                      Optional
                    </span>
                  </label>

                  <input
                    id="service"
                    name="service"
                    value={form.service}
                    onChange={handleChange}
                    maxLength={100}
                    placeholder="Which service did you use?"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                  />
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <label
                      htmlFor="comment"
                      className="text-sm font-bold text-slate-700"
                    >
                      Your Feedback
                      <span className="ml-1 text-red-500">*</span>
                    </label>

                    <span className="text-xs text-slate-400">
                      {form.comment.length}/1000
                    </span>
                  </div>

                  <textarea
                    id="comment"
                    name="comment"
                    value={form.comment}
                    onChange={handleChange}
                    maxLength={1000}
                    required
                    rows={5}
                    placeholder="Tell us what you liked or how we can improve..."
                    className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm leading-6 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                  />
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={submitting}
                className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-4 font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <RefreshCw size={19} className="animate-spin" />
                ) : (
                  <Send size={19} />
                )}

                {submitting ? 'Submitting Your Review...' : 'Submit My Review'}
              </button>
            </form>

            {/* Privacy and Footer */}
            <div className="mt-6 flex items-start justify-center gap-2 text-center">
              <ShieldCheck
                size={15}
                className="mt-0.5 shrink-0 text-emerald-600"
              />
              <p className="text-xs leading-5 text-slate-400">
                Your feedback is submitted securely to help this business
                improve its service.
              </p>
            </div>
          </div>
        </section>

        <p className="mt-6 text-center text-xs font-medium text-slate-400">
          Made with care by RateLoop
        </p>
      </main>
    </div>
  )
}

export default CustomerReview
