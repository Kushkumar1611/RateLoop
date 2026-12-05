
import { Link } from 'react-router-dom'
import {
  Star,
  QrCode,
  MessageCircle,
  BarChart3,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  Menu,
  X,
} from 'lucide-react'
import { useState } from 'react'

const Home = () => {
  const [menuOpen, setMenuOpen] = useState(false)

  const features = [
    {
      icon: QrCode,
      title: 'QR Code Reviews',
      description:
        'Let customers scan your business QR code and share their experience in seconds.',
    },
    {
      icon: MessageCircle,
      title: 'WhatsApp Notifications',
      description:
        'Forward customer feedback to your WhatsApp with a ready-to-send message.',
    },
    {
      icon: BarChart3,
      title: 'Review Analytics',
      description:
        'Understand your customer satisfaction with ratings and review statistics.',
    },
    {
      icon: ShieldCheck,
      title: 'Business Control',
      description:
        'Manage your business profile, feedback and QR codes from one workspace.',
    },
  ]

  const steps = [
    ['01', 'Create your business profile', 'Add your business details and WhatsApp number.'],
    ['02', 'Download your QR code', 'Display your unique QR code at your business.'],
    ['03', 'Collect customer feedback', 'Customers scan, rate and submit their experience.'],
  ]

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-600 text-white">
              <Star size={22} fill="currentColor" />
            </div>
            <span className="text-2xl font-extrabold tracking-tight">
              Rate<span className="text-indigo-600">Loop</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-8 md:flex">
            <a href="#features" className="text-sm font-medium text-slate-600 hover:text-indigo-600">Features</a>
            <a href="#how-it-works" className="text-sm font-medium text-slate-600 hover:text-indigo-600">How it works</a>
            <a href="#benefits" className="text-sm font-medium text-slate-600 hover:text-indigo-600">Benefits</a>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Link to="/login" className="rounded-xl px-5 py-2.5 text-sm font-semibold hover:bg-slate-100">
              Login
            </Link>
            <Link to="/register" className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700">
              Get Started <ArrowRight size={16} className="ml-1 inline" />
            </Link>
          </div>

          <button
            className="rounded-lg p-2 md:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {menuOpen && (
          <div className="space-y-3 border-t border-slate-100 bg-white px-5 py-5 md:hidden">
            <a href="#features" onClick={() => setMenuOpen(false)} className="block py-2">Features</a>
            <a href="#how-it-works" onClick={() => setMenuOpen(false)} className="block py-2">How it works</a>
            <a href="#benefits" onClick={() => setMenuOpen(false)} className="block py-2">Benefits</a>
            <Link to="/login" className="block py-2 font-semibold text-indigo-600">Login</Link>
            <Link to="/register" className="block rounded-xl bg-indigo-600 p-3 text-center font-semibold text-white">Get Started</Link>
          </div>
        )}
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-violet-50">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 md:grid-cols-2 md:py-28">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-4 py-2 text-sm font-semibold text-indigo-700">
              <Star size={15} fill="currentColor" />
              Smarter customer feedback
            </div>

            <h1 className="text-4xl font-black leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Every customer
              <span className="block text-indigo-600">opinion matters.</span>
              Every review
              <span className="block">helps you grow.</span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
              Collect customer ratings through QR codes, receive feedback
              through WhatsApp and understand your business performance
              with RateLoop.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link to="/register" className="rounded-xl bg-indigo-600 px-7 py-4 font-bold text-white shadow-xl shadow-indigo-200 transition hover:-translate-y-1 hover:bg-indigo-700">
                Start for your business <ArrowRight size={18} className="ml-2 inline" />
              </Link>
              <a href="#how-it-works" className="rounded-xl border border-slate-200 bg-white px-7 py-4 font-bold text-slate-700 hover:bg-slate-50">
                Explore how it works
              </a>
            </div>

            <div className="mt-8 flex flex-wrap gap-5 text-sm text-slate-500">
              <span><CheckCircle2 size={16} className="mr-1 inline text-green-600" /> Easy QR setup</span>
              <span><CheckCircle2 size={16} className="mr-1 inline text-green-600" /> Simple dashboard</span>
              <span><CheckCircle2 size={16} className="mr-1 inline text-green-600" /> No WhatsApp API required</span>
            </div>
          </div>

          {/* Product preview */}
          <div className="relative">
            <div className="absolute -inset-5 rounded-[2rem] bg-indigo-200/40 blur-3xl" />

            <div className="relative rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl shadow-indigo-100 sm:p-7">
              <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                <div>
                  <p className="text-sm text-slate-400">Business overview</p>
                  <h3 className="mt-1 text-xl font-bold">Your performance</h3>
                </div>
                <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                  <BarChart3 size={24} />
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-indigo-50 p-4">
                  <p className="text-sm text-indigo-600">Total reviews</p>
                  <p className="mt-2 text-3xl font-black">248</p>
                  <p className="mt-1 text-xs text-slate-500">Illustrative preview</p>
                </div>
                <div className="rounded-2xl bg-amber-50 p-4">
                  <p className="text-sm text-amber-700">Average rating</p>
                  <p className="mt-2 text-3xl font-black">4.8 <Star className="inline text-amber-500" size={20} fill="currentColor" /></p>
                  <p className="mt-1 text-xs text-slate-500">Illustrative preview</p>
                </div>
              </div>

              <div className="mt-6 rounded-2xl border border-slate-100 p-5">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold">Customer satisfaction</h4>
                  <span className="text-xs text-slate-400">Example data</span>
                </div>

                {[5, 4, 3, 2, 1].map((rating, index) => (
                  <div key={rating} className="mt-4 flex items-center gap-3">
                    <span className="w-3 text-sm font-semibold">{rating}</span>
                    <Star size={14} className="text-amber-400" fill="currentColor" />
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-indigo-500"
                        style={{ width: `${[88, 70, 35, 15, 8][index]}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex items-center gap-3 rounded-2xl bg-green-50 p-4">
                <div className="rounded-xl bg-green-100 p-2 text-green-700">
                  <MessageCircle size={22} />
                </div>
                <div>
                  <p className="font-bold text-green-800">WhatsApp ready</p>
                  <p className="text-xs text-green-700">Customer feedback message prepared</p>
                </div>
                <CheckCircle2 className="ml-auto text-green-600" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl px-5 py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-bold uppercase tracking-widest text-indigo-600">Features</p>
          <h2 className="mt-4 text-3xl font-black sm:text-4xl">
            Everything you need to understand your customers
          </h2>
          <p className="mt-4 leading-7 text-slate-500">
            Simple tools to collect, manage and understand customer feedback.
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, description }) => (
            <div key={title} className="rounded-2xl border border-slate-100 bg-white p-7 transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-50">
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
                <Icon size={24} />
              </div>
              <h3 className="mt-6 text-lg font-bold">{title}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-500">{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="bg-slate-50 py-24">
        <div className="mx-auto max-w-7xl px-5">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-bold uppercase tracking-widest text-indigo-600">How it works</p>
            <h2 className="mt-4 text-3xl font-black sm:text-4xl">
              Get started in three simple steps
            </h2>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {steps.map(([number, title, description]) => (
              <div key={number} className="rounded-2xl border border-slate-100 bg-white p-8">
                <p className="text-4xl font-black text-indigo-200">{number}</p>
                <h3 className="mt-5 text-xl font-bold">{title}</h3>
                <p className="mt-3 leading-7 text-slate-500">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section id="benefits" className="mx-auto max-w-7xl px-5 py-24">
        <div className="rounded-3xl bg-indigo-600 px-7 py-14 text-center text-white sm:px-16">
          <h2 className="text-3xl font-black sm:text-4xl">
            Make every customer experience count.
          </h2>
          <p className="mx-auto mt-5 max-w-2xl leading-7 text-indigo-100">
            Give your customers a simple way to share feedback and give your
            business a better way to understand it.
          </p>
          <Link to="/register" className="mt-8 inline-flex items-center rounded-xl bg-white px-7 py-4 font-bold text-indigo-700 hover:bg-indigo-50">
            Create your business account <ArrowRight size={18} className="ml-2" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-100 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-9 sm:flex-row sm:items-center sm:justify-between">
          <Link to="/" className="text-xl font-black">
            Rate<span className="text-indigo-600">Loop</span>
          </Link>
          <p className="text-sm text-slate-500">
            © {new Date().getFullYear()} RateLoop. All rights reserved.
          </p>
          <div className="flex gap-5 text-sm text-slate-500">
            <Link to="/login" className="hover:text-indigo-600">Login</Link>
            <Link to="/register" className="hover:text-indigo-600">Register</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Home
