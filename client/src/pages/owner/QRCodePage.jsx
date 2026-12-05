import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import QRCode from 'qrcode'
import {
  Download,
  Copy,
  QrCode,
  ExternalLink,
  ArrowLeft,
  Share2,
  Printer,
  Store,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  ShieldCheck,
  MessageSquare,
  Star,
  LayoutDashboard,
} from 'lucide-react'

import api from '../../services/api'

const QRCodePage = () => {
  const [business, setBusiness] = useState(null)
  const [qrImage, setQrImage] = useState('')
  const [reviewUrl, setReviewUrl] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [shareMessage, setShareMessage] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false

    const generateQR = async () => {
      try {
        setLoading(true)
        setError('')
        setBusiness(null)
        setQrImage('')
        setReviewUrl('')

        const response = await api.get('/business/me')

        const data =
          response.data?.business ||
          response.data?.data?.business ||
          response.data?.data ||
          response.data

        if (!data || !data._id) {
          throw new Error('Please create your business profile first.')
        }

        if (cancelled) return

        setBusiness(data)

        if (data.isActive !== true) {
          setError(
            'Your business is inactive. Its QR code cannot accept reviews. Please contact Admin to reactivate it.'
          )
          return
        }

        const owner =
          data.owner && typeof data.owner === 'object'
            ? data.owner
            : null

        if (
          owner &&
          (owner.isActive === false ||
            owner.approvalStatus !== 'approved')
        ) {
          setError(
            'Your owner account is not active or approved. The QR code is unavailable. Please contact Admin.'
          )
          return
        }

        if (!data.qrCodeId) {
          setError(
            'Your business QR code ID is missing. Please contact Admin.'
          )
          return
        }

        const url = `${window.location.origin}/review/${data.qrCodeId}`

        const qr = await QRCode.toDataURL(url, {
          width: 700,
          margin: 3,
          errorCorrectionLevel: 'H',
          color: {
            dark: '#111827',
            light: '#FFFFFF',
          },
        })

        if (cancelled) return

        setReviewUrl(url)
        setQrImage(qr)
      } catch (err) {
        if (cancelled) return

        setError(
          err.response?.data?.message ||
            err.message ||
            'Unable to generate QR code. Please try again.'
        )
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    generateQR()

    return () => {
      cancelled = true
    }
  }, [reloadKey])

  // Download QR Code
  const downloadQR = () => {
    if (!qrImage || !business) return

    const link = document.createElement('a')
    link.href = qrImage
    link.download = `${business.name}-RateLoop-QR.png`

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Copy Customer Review Link
  const copyLink = async () => {
    if (!reviewUrl) return

    try {
      await navigator.clipboard.writeText(reviewUrl)

      setCopied(true)
      setShareMessage('Review link copied successfully!')

      setTimeout(() => {
        setCopied(false)
        setShareMessage('')
      }, 3000)
    } catch {
      setShareMessage(
        'Unable to copy. Please copy the link manually.'
      )
    }
  }

  // Share Customer Review Link
  const shareLink = async () => {
    if (!reviewUrl) return

    const shareData = {
      title: `${business?.name || 'Our Business'} - RateLoop`,
      text: 'Please scan or open this link to review our service.',
      url: reviewUrl,
    }

    try {
      if (navigator.share) {
        await navigator.share(shareData)
      } else {
        await copyLink()
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        setShareMessage('Unable to share the link.')
      }
    }
  }

  // Print QR Code
  const printQR = () => {
    if (!qrImage) return
    window.print()
  }

  // Loading Screen
  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-50">
        <div className="text-center">
          <RefreshCw
            size={32}
            className="mx-auto animate-spin text-indigo-600"
          />

          <p className="mt-4 text-sm font-medium text-slate-500">
            Generating your business QR code...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur print:hidden">
        <div className="mx-auto flex max-w-[1300px] items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <Link
              to="/owner/home"
              className="rounded-xl border border-slate-200 p-2.5 text-slate-600 transition hover:bg-slate-100"
              aria-label="Back to owner dashboard"
            >
              <ArrowLeft size={19} />
            </Link>

            <div>
              <Link
                to="/owner/home"
                className="text-lg font-extrabold text-indigo-600"
              >
                RateLoop<span className="text-slate-900">.</span>
              </Link>

              <p className="text-xs text-slate-400">
                Owner / QR Code Center
              </p>
            </div>
          </div>

          <Link
            to="/owner/reviews"
            className="hidden items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-600 sm:inline-flex"
          >
            <MessageSquare size={17} />
            My Reviews
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[1300px] px-5 py-7 sm:px-8 sm:py-10">
        {/* Page Heading */}
        <section className="mb-8 print:hidden">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-600">
            <ShieldCheck size={14} />
            BUSINESS OWNER PORTAL
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            QR Code Center
          </h1>

          <p className="mt-2 text-sm text-slate-500 sm:text-base">
            Let customers scan your QR code and submit service reviews.
          </p>
        </section>

        {/* Error Message */}
        {error && (
          <section className="mb-7 rounded-2xl border border-red-200 bg-red-50 p-6 print:hidden">
            <div className="flex items-start gap-3">
              <AlertCircle
                size={22}
                className="mt-0.5 shrink-0 text-red-600"
              />

              <div>
                <h2 className="font-bold text-red-800">
                  QR Code Unavailable
                </h2>

                <p className="mt-2 text-sm leading-6 text-red-700">
                  {error}
                </p>

                <div className="mt-4 flex flex-wrap gap-3">
                  <Link
                    to="/owner/business"
                    className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-red-700"
                  >
                    <Store size={16} />
                    Open Business Profile
                  </Link>

                  <button
                    type="button"
                    onClick={() =>
                      setReloadKey((value) => value + 1)
                    }
                    className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-bold text-red-700 transition hover:bg-red-100"
                  >
                    <RefreshCw size={16} />
                    Try Again
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* QR Code Content */}
        {!error && business && qrImage && (
          <>
            {/* Business Information */}
            <section className="relative mb-7 overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-600 p-6 text-white shadow-xl shadow-indigo-200 sm:p-8 print:hidden">
              <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/15">
                  <Store size={32} />
                </div>

                <div>
                  <p className="text-sm font-medium text-indigo-100">
                    Your Registered Business
                  </p>

                  <h2 className="mt-1 text-2xl font-extrabold">
                    {business.name}
                  </h2>

                  <p className="mt-2 text-sm text-indigo-100">
                    {business.category || 'Business'}
                    {business.city ? ` · ${business.city}` : ''}
                  </p>
                </div>

                <div className="sm:ml-auto">
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold">
                    <CheckCircle size={14} />
                    Active Business
                  </span>
                </div>
              </div>

              <div className="absolute -right-16 -top-24 h-64 w-64 rounded-full border-[35px] border-white/10" />

              <div className="absolute -bottom-28 right-32 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
            </section>

            <div className="grid items-start gap-7 lg:grid-cols-[1.1fr_0.9fr]">
              {/* QR Display */}
              <section className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
                <div className="border-b border-slate-100 p-6 text-center">
                  <div className="mx-auto inline-flex rounded-xl bg-indigo-50 p-3 text-indigo-600">
                    <QrCode size={28} />
                  </div>

                  <h2 className="mt-4 text-2xl font-extrabold text-slate-900">
                    Your Business QR Code
                  </h2>

                  <p className="mt-2 text-sm text-slate-500">
                    Scan to rate our service
                  </p>
                </div>

                {/* Printable QR Card */}
                <div
                  id="rateloop-print-card"
                  className="flex flex-col items-center p-6 sm:p-10"
                >
                  <div className="w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-5 text-center sm:p-7">
                    <div className="mb-4">
                      <p className="text-xl font-extrabold text-indigo-600">
                        RateLoop<span className="text-slate-900">.</span>
                      </p>

                      <p className="mt-1 text-xs font-medium text-slate-400">
                        YOUR FEEDBACK MATTERS
                      </p>
                    </div>

                    <div className="mx-auto w-full max-w-[280px] rounded-2xl border border-slate-100 bg-white p-3">
                      <img
                        src={qrImage}
                        alt="Business review QR code"
                        className="block h-auto w-full"
                      />
                    </div>

                    <h3 className="mt-5 text-xl font-extrabold text-slate-900">
                      {business.name}
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                      Scan this QR code to share your experience with us.
                    </p>

                    <div className="mt-5 flex justify-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          size={19}
                          className="fill-amber-400 text-amber-400"
                        />
                      ))}
                    </div>

                    <p className="mt-3 text-xs font-semibold text-indigo-600">
                      Thank you for your feedback!
                    </p>
                  </div>
                </div>

                {/* QR Actions */}
                <div className="border-t border-slate-100 p-5 sm:p-6 print:hidden">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <button
                      onClick={downloadQR}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
                    >
                      <Download size={18} />
                      Download QR PNG
                    </button>

                    <button
                      onClick={printQR}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                    >
                      <Printer size={18} />
                      Print QR Code
                    </button>

                    <button
                      onClick={copyLink}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                    >
                      {copied ? (
                        <CheckCircle
                          size={18}
                          className="text-emerald-600"
                        />
                      ) : (
                        <Copy size={18} />
                      )}

                      {copied ? 'Copied!' : 'Copy Review Link'}
                    </button>

                    <button
                      onClick={shareLink}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                    >
                      <Share2 size={18} />
                      Share Link
                    </button>
                  </div>

                  {shareMessage && (
                    <p
                      aria-live="polite"
                      className="mt-4 rounded-xl bg-emerald-50 p-3 text-center text-sm font-semibold text-emerald-700"
                    >
                      {shareMessage}
                    </p>
                  )}
                </div>
              </section>

              {/* Instructions and URL */}
              <div className="space-y-6 print:hidden">
                {/* Review Link */}
                <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                      <ExternalLink size={21} />
                    </div>

                    <div>
                      <h2 className="font-extrabold text-slate-900">
                        Customer Review Link
                      </h2>

                      <p className="text-xs text-slate-500">
                        Share this link with customers
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 rounded-xl bg-slate-50 p-4">
                    <p className="break-all text-sm leading-6 text-indigo-600">
                      {reviewUrl}
                    </p>
                  </div>

                  <a
                    href={reviewUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-sm font-bold text-indigo-600 transition hover:bg-indigo-100"
                  >
                    Preview Customer Review Page
                    <ExternalLink size={16} />
                  </a>
                </section>

                {/* Instructions */}
                <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                  <h2 className="font-extrabold text-slate-900">
                    How to Use Your QR Code
                  </h2>

                  <div className="mt-5 space-y-5">
                    {[
                      {
                        number: '01',
                        title: 'Download Your QR',
                        description:
                          'Save your business QR code as a PNG image.',
                      },
                      {
                        number: '02',
                        title: 'Print and Display',
                        description:
                          'Place it at your counter, reception or service area.',
                      },
                      {
                        number: '03',
                        title: 'Customers Scan',
                        description:
                          'Customers scan the code and submit their rating and feedback.',
                      },
                      {
                        number: '04',
                        title: 'Receive Feedback',
                        description:
                          'The customer can open WhatsApp with the review message ready to send.',
                      },
                    ].map((step) => (
                      <div
                        key={step.number}
                        className="flex gap-4"
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-sm font-extrabold text-indigo-600">
                          {step.number}
                        </div>

                        <div>
                          <h3 className="text-sm font-bold text-slate-800">
                            {step.title}
                          </h3>

                          <p className="mt-1 text-xs leading-5 text-slate-500">
                            {step.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* WhatsApp Notice */}
                <section className="rounded-2xl border border-emerald-100 bg-emerald-50 p-5">
                  <div className="flex items-start gap-3">
                    <MessageSquare
                      size={21}
                      className="mt-0.5 shrink-0 text-emerald-700"
                    />

                    <div>
                      <h3 className="font-bold text-emerald-900">
                        Normal WhatsApp Integration
                      </h3>

                      <p className="mt-2 text-xs leading-6 text-emerald-800">
                        RateLoop uses WhatsApp Click-to-Chat. The customer
                        opens WhatsApp with the review message prepared and
                        manually taps Send. No Meta Cloud API is used.
                      </p>
                    </div>
                  </div>
                </section>
              </div>
            </div>
          </>
        )}

        {/* Footer */}
        <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 py-6 text-xs text-slate-400 print:hidden">
          <p>
            © {new Date().getFullYear()} RateLoop. All rights reserved.
          </p>

          <Link
            to="/owner/home"
            className="inline-flex items-center gap-2 font-semibold text-indigo-600 hover:text-indigo-800"
          >
            <LayoutDashboard size={15} />
            Owner Dashboard
          </Link>
        </footer>
      </main>
    </div>
  )
}

export default QRCodePage