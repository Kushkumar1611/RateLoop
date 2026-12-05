
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  Search,
  RefreshCw,
  Users,
  Store,
  Mail,
  MapPin,
  CheckCircle,
  XCircle,
  Clock,
  ShieldCheck,
  Power,
  Building2,
  AlertCircle,
} from 'lucide-react'

import api from '../../services/api'

const OwnerManagement = () => {
  const [owners, setOwners] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [actionId, setActionId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

  const fetchOwners = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }

      setError('')

      const response = await api.get('/admin/owners')
      setOwners(response.data.owners || [])
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load owners. Please try again.'
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    fetchOwners()
  }, [fetchOwners])

  const handleApproval = async (owner, approvalStatus) => {
    const action = approvalStatus === 'approved' ? 'approve' : 'reject'

    if (!window.confirm(`Are you sure you want to ${action} ${owner.name}?`)) {
      return
    }

    try {
      setActionId(owner._id)
      setError('')
      setSuccess('')

      await api.patch(`/admin/owners/${owner._id}/approval`, {
        approvalStatus,
      })

      setSuccess(
        approvalStatus === 'approved'
          ? `${owner.name} has been approved.`
          : `${owner.name} has been rejected.`
      )

      await fetchOwners(true)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update owner approval.'
      )
    } finally {
      setActionId(null)
    }
  }

  const handleActivation = async (owner) => {
    const nextStatus = !owner.isActive
    const action = nextStatus ? 'activate' : 'deactivate'

    if (!window.confirm(
      `Are you sure you want to ${action} ${owner.name}?`
    )) {
      return
    }

    try {
      setActionId(owner._id)
      setError('')
      setSuccess('')

      await api.patch(`/admin/owners/${owner._id}/status`, {
        isActive: nextStatus,
      })

      setSuccess(
        nextStatus
          ? `${owner.name} has been activated.`
          : `${owner.name} has been deactivated. Their QR code can no longer accept reviews.`
      )

      await fetchOwners(true)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update owner status.'
      )
    } finally {
      setActionId(null)
    }
  }

  const counts = useMemo(() => ({
    all: owners.length,
    pending: owners.filter(
      (owner) =>
        !owner.approvalStatus ||
        owner.approvalStatus === 'pending'
    ).length,
    approved: owners.filter(
      (owner) => owner.approvalStatus === 'approved'
    ).length,
    rejected: owners.filter(
      (owner) => owner.approvalStatus === 'rejected'
    ).length,
    inactive: owners.filter(
      (owner) => owner.isActive === false
    ).length,
  }), [owners])

  const filteredOwners = useMemo(() => {
    const term = search.trim().toLowerCase()

    return owners.filter((owner) => {
      const matchesSearch =
        !term ||
        owner.name?.toLowerCase().includes(term) ||
        owner.email?.toLowerCase().includes(term) ||
        owner.business?.name?.toLowerCase().includes(term)

      let matchesFilter = true

      if (filter === 'pending') {
        matchesFilter =
          !owner.approvalStatus ||
          owner.approvalStatus === 'pending'
      } else if (filter === 'approved') {
        matchesFilter = owner.approvalStatus === 'approved'
      } else if (filter === 'rejected') {
        matchesFilter = owner.approvalStatus === 'rejected'
      } else if (filter === 'inactive') {
        matchesFilter = owner.isActive === false
      }

      return matchesSearch && matchesFilter
    })
  }, [owners, search, filter])

  const statusBadge = (owner) => {
    if (owner.isActive === false) {
      return (
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
          Inactive
        </span>
      )
    }

    if (owner.approvalStatus === 'approved') {
      return (
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
          Approved
        </span>
      )
    }

    if (owner.approvalStatus === 'rejected') {
      return (
        <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-700">
          Rejected
        </span>
      )
    }

    return (
      <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
        Pending
      </span>
    )
  }

  const statCards = [
    {
      label: 'Total Owners',
      value: counts.all,
      icon: Users,
      color: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Pending Approval',
      value: counts.pending,
      icon: Clock,
      color: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Approved',
      value: counts.approved,
      icon: CheckCircle,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Inactive',
      value: counts.inactive,
      icon: Power,
      color: 'bg-slate-100 text-slate-600',
    },
  ]

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8">

          <div>
            <Link
              to="/admin/home"
              className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-indigo-600"
            >
              <ArrowLeft size={17} />
              Back to Dashboard
            </Link>

            <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
              Owner Management
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage owner accounts, approvals and access.
            </p>
          </div>

          <button
            onClick={() => fetchOwners(true)}
            disabled={refreshing}
            className="flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={refreshing ? 'animate-spin' : ''}
            />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">

        {/* Notifications */}
        {error && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle size={19} className="shrink-0" />
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
          >
            <CheckCircle size={19} className="shrink-0" />
            {success}
          </div>
        )}

        {/* Statistics */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {statCards.map((item) => {
            const Icon = item.icon

            return (
              <div
                key={item.label}
                className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
              >
                <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${item.color}`}>
                  <Icon size={21} />
                </div>

                <p className="text-2xl font-black text-slate-900">
                  {loading ? '—' : item.value}
                </p>

                <p className="mt-1 text-xs font-semibold text-slate-500 sm:text-sm">
                  {item.label}
                </p>
              </div>
            )
          })}
        </div>

        {/* Owner list */}
        <section className="mt-8 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">

          <div className="border-b border-slate-100 p-5 sm:p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Registered Owners
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Search, review and manage owner accounts.
                </p>
              </div>

              <div className="relative w-full lg:max-w-sm">
                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name, email or business..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                />
              </div>
            </div>

            {/* Filters */}
            <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
              {[
                ['all', 'All Owners'],
                ['pending', 'Pending'],
                ['approved', 'Approved'],
                ['rejected', 'Rejected'],
                ['inactive', 'Inactive'],
              ].map(([value, label]) => (
                <button
                  key={value}
                  onClick={() => setFilter(value)}
                  className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                    filter === value
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {label}
                  <span className="ml-2 opacity-75">
                    {counts[value]}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="grid min-h-64 place-items-center">
              <div className="text-center">
                <RefreshCw
                  size={30}
                  className="mx-auto animate-spin text-indigo-600"
                />
                <p className="mt-3 text-sm font-medium text-slate-500">
                  Loading owners...
                </p>
              </div>
            </div>
          ) : filteredOwners.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <Users size={40} className="mx-auto text-slate-300" />
              <h3 className="mt-4 font-bold text-slate-800">
                No owners found
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Try another search or status filter.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredOwners.map((owner) => {
                const business = owner.business
                const busy = actionId === owner._id

                return (
                  <article
                    key={owner._id}
                    className="p-5 transition hover:bg-slate-50/70 sm:p-6"
                  >
                    <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">

                      {/* Owner information */}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-3">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-lg font-black text-indigo-600">
                            {owner.name?.charAt(0)?.toUpperCase() || 'O'}
                          </div>

                          <div className="min-w-0">
                            <h3 className="break-words font-extrabold text-slate-900">
                              {owner.name}
                            </h3>
                            <p className="mt-1 flex items-center gap-1.5 break-all text-sm text-slate-500">
                              <Mail size={14} className="shrink-0" />
                              {owner.email}
                            </p>
                          </div>

                          {statusBadge(owner)}
                        </div>

                        {/* Business information */}
                        <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50 p-4">
                          {business ? (
                            <>
                              <div className="flex items-center gap-2 font-bold text-slate-800">
                                <Store size={17} className="text-indigo-600" />
                                {business.name}
                              </div>

                              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">
                                {business.category && (
                                  <span className="flex items-center gap-1">
                                    <Building2 size={13} />
                                    {business.category}
                                  </span>
                                )}

                                {business.city && (
                                  <span className="flex items-center gap-1">
                                    <MapPin size={13} />
                                    {business.city}
                                  </span>
                                )}

                                <span>
                                  Business: {business.isActive ? 'Active' : 'Inactive'}
                                </span>
                              </div>
                            </>
                          ) : (
                            <p className="flex items-center gap-2 text-sm text-slate-500">
                              <Store size={16} />
                              No business created yet
                            </p>
                          )}
                        </div>

                        <p className="mt-3 text-xs text-slate-400">
                          Registered: {
                            owner.createdAt
                              ? new Date(owner.createdAt).toLocaleDateString()
                              : 'Not available'
                          }
                        </p>
                      </div>

                      {/* Actions */}
                      <div className="flex w-full flex-col gap-2 xl:w-52">

                        {owner.approvalStatus !== 'approved' && (
                          <button
                            onClick={() => handleApproval(owner, 'approved')}
                            disabled={busy}
                            className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                          >
                            <CheckCircle size={17} />
                            Approve Owner
                          </button>
                        )}

                        {owner.approvalStatus !== 'rejected' && (
                          <button
                            onClick={() => handleApproval(owner, 'rejected')}
                            disabled={busy}
                            className="flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-3 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                          >
                            <XCircle size={17} />
                            Reject Owner
                          </button>
                        )}

                        {owner.approvalStatus === 'approved' && (
                          <button
                            onClick={() => handleActivation(owner)}
                            disabled={busy}
                            className={`flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition disabled:opacity-50 ${
                              owner.isActive
                                ? 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                                : 'bg-indigo-600 text-white hover:bg-indigo-700'
                            }`}
                          >
                            <Power size={17} />
                            {owner.isActive ? 'Deactivate Owner' : 'Activate Owner'}
                          </button>
                        )}

                        {busy && (
                          <p className="text-center text-xs text-indigo-600">
                            Updating account...
                          </p>
                        )}

                        <div className="flex items-center justify-center gap-1.5 pt-1 text-xs text-slate-400">
                          <ShieldCheck size={14} />
                          Admin controlled access
                        </div>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}

          <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-400 sm:px-6">
            Showing {filteredOwners.length} of {owners.length} owners
          </div>
        </section>

      </main>
    </div>
  )
}

export default OwnerManagement
