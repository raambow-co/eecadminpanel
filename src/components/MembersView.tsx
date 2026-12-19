import React, { useState, useMemo } from 'react';
import {
  Search,
  Plus,
  Download,
  X,
  Phone,
  Mail,
  Building2,
  Trash2,
  CheckCircle2,
} from 'lucide-react';
import {
  MemberRecord,
  MemberStatus,
  AcquisitionSource,
} from '../data/adminData';

interface MembersViewProps {
  members: MemberRecord[];
  onAddMember: (member: Omit<MemberRecord, 'id'>) => void;
  onUpdateStatus: (id: string, status: MemberStatus) => void;
  onDeleteMember: (id: string) => void;
}

const SOURCES: ('All' | AcquisitionSource)[] = [
  'All',
  'Founder Referral',
  'Instagram Reels',
  'Direct Website',
  'Campus Outreach',
  'Chapter Meetup',
];

const STATUSES: ('All' | MemberStatus)[] = ['All', 'Active', 'Mentor', 'Pending', 'Visitor'];

const STATUS_META: Record<
  MemberStatus,
  { shortLabel: string; badgeLabel: string; badgeClass: string }
> = {
  Active: {
    shortLabel: 'Official Member',
    badgeLabel: '✓ Official EEC Member',
    badgeClass: 'bg-emerald-50 text-emerald-700 border border-emerald-200/80',
  },
  Mentor: {
    shortLabel: 'EEC Mentor',
    badgeLabel: '★ EEC Mentor',
    badgeClass: 'bg-violet-50 text-violet-700 border border-violet-200/80',
  },
  Pending: {
    shortLabel: 'Pending',
    badgeLabel: 'Registered · Pending',
    badgeClass: 'bg-blue-50 text-[#1D63ED] border border-blue-200/80',
  },
  Visitor: {
    shortLabel: 'First-Time Guest',
    badgeLabel: 'First-Time Guest · Visitor',
    badgeClass: 'bg-amber-50 text-amber-800 border border-amber-200/80',
  },
};

export const MembersView: React.FC<MembersViewProps> = ({
  members,
  onAddMember,
  onUpdateStatus,
  onDeleteMember,
}) => {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | MemberStatus>('All');
  const [sourceFilter, setSourceFilter] = useState<'All' | AcquisitionSource>('All');
  const [selectedMember, setSelectedMember] = useState<MemberRecord | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  // Add Member Form State
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newSource, setNewSource] = useState<AcquisitionSource>('Founder Referral');
  const [newStatus, setNewStatus] = useState<MemberStatus>('Active');
  const [newNotes, setNewNotes] = useState('');

  const tierCounts = useMemo(() => {
    let official = 0;
    let mentor = 0;
    let pending = 0;
    let visitor = 0;
    for (const m of members) {
      if (m.status === 'Active') official += 1;
      else if (m.status === 'Mentor') mentor += 1;
      else if (m.status === 'Pending') pending += 1;
      else visitor += 1;
    }
    return { official, mentor, pending, visitor };
  }, [members]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members.filter((m) => {
      const matchesQuery =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.company.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || m.status === statusFilter;
      const matchesSource = sourceFilter === 'All' || m.source === sourceFilter;
      return matchesQuery && matchesStatus && matchesSource;
    });
  }, [members, query, statusFilter, sourceFilter]);

  const handleExportCsv = () => {
    const headers = ['Name', 'Email', 'Phone', 'Company', 'Role', 'Source', 'Status', 'Joined Date', 'Events Attended'];
    const rows = filtered.map((m) =>
      [m.name, m.email, m.phone, m.company, m.role, m.source, m.status, m.joinedDate, String(m.eventsAttended)]
        .map((val) => `"${val.replace(/"/g, '""')}"`)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'eec-members-directory.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCreateMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;
    onAddMember({
      name: newName.trim(),
      email: newEmail.trim(),
      phone: newPhone.trim() || '+91 98480 00000',
      company: newCompany.trim() || 'Independent Founder',
      role: newRole.trim() || 'Founder',
      source: newSource,
      status: newStatus,
      joinedDate: new Date().toISOString().slice(0, 10),
      eventsAttended: 0,
      notes: newNotes.trim(),
    });
    setNewName('');
    setNewEmail('');
    setNewPhone('');
    setNewCompany('');
    setNewRole('');
    setNewNotes('');
    setAddOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4">
        <div>
          <h2 className="text-[21px] sm:text-[24px] font-extrabold text-[#141518]">
            Members &amp; Acquisition CRM
          </h2>
          <p className="text-[13px] sm:text-[13.5px] text-[#52525B]">
            See every member, where they came from, their status, and event engagement.
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={handleExportCsv}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-full bg-white hover:bg-gray-50 border border-gray-200 px-4 py-2 text-[13px] font-semibold text-[#374151] cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-full bg-[#141518] hover:bg-[#1F2127] text-white px-4 py-2 text-[13px] font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Member</span>
          </button>
        </div>
      </div>

      {/* Tier Breakdown Strip: Official Members vs First-Time Guests / Visitors */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => setStatusFilter(statusFilter === 'Active' ? 'All' : 'Active')}
          className={`card-surface rounded-2xl p-3.5 sm:p-4 text-left transition-all cursor-pointer ${
            statusFilter === 'Active' ? 'ring-2 ring-emerald-500 border-emerald-300' : 'hover:border-gray-300'
          }`}
        >
          <div className="text-[11.5px] font-semibold text-emerald-700">Official EEC Members</div>
          <div className="mt-1 text-[22px] sm:text-[26px] font-extrabold text-[#141518] leading-none">
            {tierCounts.official}
          </div>
          <div className="mt-1 text-[11px] text-[#6B7280]">Verified club members</div>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter(statusFilter === 'Visitor' ? 'All' : 'Visitor')}
          className={`card-surface rounded-2xl p-3.5 sm:p-4 text-left transition-all cursor-pointer ${
            statusFilter === 'Visitor' ? 'ring-2 ring-amber-500 border-amber-300' : 'hover:border-gray-300'
          }`}
        >
          <div className="text-[11.5px] font-semibold text-amber-800">First-Time Guests / Visitors</div>
          <div className="mt-1 text-[22px] sm:text-[26px] font-extrabold text-[#141518] leading-none">
            {tierCounts.visitor}
          </div>
          <div className="mt-1 text-[11px] text-[#6B7280]">Just logged in · 0 events</div>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter(statusFilter === 'Pending' ? 'All' : 'Pending')}
          className={`card-surface rounded-2xl p-3.5 sm:p-4 text-left transition-all cursor-pointer ${
            statusFilter === 'Pending' ? 'ring-2 ring-[#1D63ED] border-blue-300' : 'hover:border-gray-300'
          }`}
        >
          <div className="text-[11.5px] font-semibold text-[#1D63ED]">Pending Approval</div>
          <div className="mt-1 text-[22px] sm:text-[26px] font-extrabold text-[#141518] leading-none">
            {tierCounts.pending}
          </div>
          <div className="mt-1 text-[11px] text-[#6B7280]">Awaiting recognition</div>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter(statusFilter === 'Mentor' ? 'All' : 'Mentor')}
          className={`card-surface rounded-2xl p-3.5 sm:p-4 text-left transition-all cursor-pointer ${
            statusFilter === 'Mentor' ? 'ring-2 ring-violet-500 border-violet-300' : 'hover:border-gray-300'
          }`}
        >
          <div className="text-[11.5px] font-semibold text-violet-700">EEC Mentors</div>
          <div className="mt-1 text-[22px] sm:text-[26px] font-extrabold text-[#141518] leading-none">
            {tierCounts.mentor}
          </div>
          <div className="mt-1 text-[11px] text-[#6B7280]">Advisory &amp; speakers</div>
        </button>
      </div>

      {/* Filters Bar */}
      <div className="card-surface rounded-2xl p-3.5 sm:p-4 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="relative flex-1 lg:max-w-md">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, email, or company..."
            className="w-full rounded-xl border border-gray-200 bg-[#FAFAFB] pl-9 pr-4 py-2 text-[13.5px] focus:border-[#1D63ED] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 min-w-0">
          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value as 'All' | AcquisitionSource)}
            aria-label="Filter by acquisition source"
            className="rounded-xl border border-gray-200 bg-[#FAFAFB] px-3 py-2 text-[13px] font-semibold text-[#374151] focus:border-[#1D63ED] focus:outline-none"
          >
            {SOURCES.map((s) => (
              <option key={s} value={s}>
                Source: {s}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 rounded-full bg-[#FAFAFB] border border-gray-200 p-1 overflow-x-auto no-scrollbar max-w-full">
            {STATUSES.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 rounded-full text-[12px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                  statusFilter === st
                    ? 'bg-[#141518] text-white'
                    : 'text-[#52525B] hover:text-[#111827]'
                }`}
              >
                {st === 'All' ? 'All' : STATUS_META[st].shortLabel}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile Members Cards */}
      <div className="md:hidden space-y-3">
        {filtered.map((m) => (
          <div
            key={m.id}
            onClick={() => setSelectedMember(m)}
            className="card-surface rounded-2xl p-4 space-y-3 active:scale-[0.99] transition-transform cursor-pointer"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="font-bold text-[15px] text-[#141518] truncate">{m.name}</div>
                <div className="text-[12px] text-[#6B7280] truncate">{m.email}</div>
              </div>
              <span
                className={`shrink-0 inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_META[m.status].badgeClass}`}
              >
                {STATUS_META[m.status].badgeLabel}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#4B5563]">
              <span className="font-semibold text-[#374151]">{m.company}</span>
              <span className="text-gray-300">·</span>
              <span>{m.role}</span>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-100">
              <div className="flex items-center gap-2 min-w-0">
                <span className="inline-flex items-center rounded-full bg-blue-50 text-[#1D63ED] px-2.5 py-0.5 text-[11px] font-semibold truncate">
                  {m.source}
                </span>
                <span className="text-[11.5px] font-semibold text-[#6B7280] shrink-0">
                  {m.eventsAttended} events
                </span>
              </div>

              <div
                className="inline-flex items-center gap-1.5 shrink-0"
                onClick={(e) => e.stopPropagation()}
              >
                {(m.status === 'Pending' || m.status === 'Visitor') && (
                  <button
                    type="button"
                    onClick={() => onUpdateStatus(m.id, 'Active')}
                    className="inline-flex items-center gap-1 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Approve</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onDeleteMember(m.id)}
                  aria-label={`Remove ${m.name}`}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="card-surface rounded-2xl p-8 text-center text-[13.5px] text-[#6B7280]">
            No members match your current filters.
          </div>
        )}
      </div>

      {/* Desktop Members Table */}
      <div className="hidden md:block card-surface rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200/80 bg-[#FAFAFB] text-[11.5px] font-bold uppercase tracking-wider text-[#6B7280]">
                <th className="py-3.5 px-5">Member</th>
                <th className="py-3.5 px-4">Company &amp; Role</th>
                <th className="py-3.5 px-4">How They Came</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Events</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-[13.5px]">
              {filtered.map((m) => (
                <tr
                  key={m.id}
                  onClick={() => setSelectedMember(m)}
                  className="hover:bg-[#FAFAFB] transition-colors cursor-pointer"
                >
                  <td className="py-4 px-5">
                    <div className="font-bold text-[#141518]">{m.name}</div>
                    <div className="text-[12px] text-[#6B7280]">{m.email}</div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="font-semibold text-[#374151]">{m.company}</div>
                    <div className="text-[12px] text-[#6B7280]">{m.role}</div>
                  </td>
                  <td className="py-4 px-4">
                    <span className="inline-flex items-center rounded-full bg-blue-50 text-[#1D63ED] px-2.5 py-0.5 text-[12px] font-semibold">
                      {m.source}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold ${STATUS_META[m.status].badgeClass}`}
                    >
                      {STATUS_META[m.status].badgeLabel}
                    </span>
                  </td>
                  <td className="py-4 px-4 font-semibold text-[#374151]">
                    {m.eventsAttended}
                  </td>
                  <td
                    className="py-4 px-5 text-right"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="inline-flex items-center gap-1.5">
                      {(m.status === 'Pending' || m.status === 'Visitor') && (
                        <button
                          type="button"
                          onClick={() => onUpdateStatus(m.id, 'Active')}
                          className="inline-flex items-center gap-1 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 text-[11.5px] font-semibold cursor-pointer"
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Recognize Member</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteMember(m.id)}
                        aria-label={`Remove ${m.name}`}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#6B7280]">
                    No members match your current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Member Detail Modal */}
      {selectedMember && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setSelectedMember(null)}
        >
          <div
            className="relative w-full max-w-lg max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white border border-gray-200 p-5 sm:p-7 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedMember(null)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <span className="text-[11.5px] font-bold uppercase tracking-wider text-[#1D63ED]">
              {selectedMember.source} · Joined {selectedMember.joinedDate}
            </span>
            <h3 className="mt-2 text-[22px] font-extrabold text-[#141518]">
              {selectedMember.name}
            </h3>
            <p className="text-[13.5px] text-[#52525B]">
              {selectedMember.role} at <strong>{selectedMember.company}</strong>
            </p>

            <div className="mt-5 space-y-2.5 text-[13.5px] text-[#374151] bg-[#FAFAFB] rounded-2xl p-4 border border-gray-200/80">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-gray-400" />
                <span>{selectedMember.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-gray-400" />
                <span>{selectedMember.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-gray-400" />
                <span>{selectedMember.eventsAttended} EEC Events Attended</span>
              </div>
            </div>

            {selectedMember.notes && (
              <div className="mt-4">
                <div className="text-[11.5px] font-bold uppercase tracking-wider text-gray-400">
                  Admin Notes
                </div>
                <p className="mt-1 text-[13.5px] text-[#4B5563]">
                  {selectedMember.notes}
                </p>
              </div>
            )}

            <div className="mt-6 pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[12.5px] font-semibold text-[#52525B]">
                Change Status:
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {(['Active', 'Mentor', 'Pending', 'Visitor'] as MemberStatus[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      onUpdateStatus(selectedMember.id, st);
                      setSelectedMember({ ...selectedMember, status: st });
                    }}
                    className={`px-3 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer ${
                      selectedMember.status === st
                        ? 'bg-[#141518] text-white'
                        : 'bg-gray-100 text-[#374151] hover:bg-gray-200'
                    }`}
                  >
                    {STATUS_META[st].shortLabel}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Member Modal */}
      {addOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setAddOpen(false)}
        >
          <div
            className="relative w-full max-w-lg max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white border border-gray-200 p-5 sm:p-7 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-[20px] font-extrabold text-[#141518]">Add New EEC Member</h3>
            <form onSubmit={handleCreateMember} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Full Name *"
                  className="rounded-xl border border-gray-200 bg-[#FAFAFB] px-3.5 py-2 text-[13.5px] focus:border-[#1D63ED] focus:bg-white focus:outline-none"
                />
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="Email *"
                  className="rounded-xl border border-gray-200 bg-[#FAFAFB] px-3.5 py-2 text-[13.5px] focus:border-[#1D63ED] focus:bg-white focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="tel"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="Phone Number"
                  className="rounded-xl border border-gray-200 bg-[#FAFAFB] px-3.5 py-2 text-[13.5px] focus:border-[#1D63ED] focus:bg-white focus:outline-none"
                />
                <input
                  type="text"
                  value={newCompany}
                  onChange={(e) => setNewCompany(e.target.value)}
                  placeholder="Business / Startup Name"
                  className="rounded-xl border border-gray-200 bg-[#FAFAFB] px-3.5 py-2 text-[13.5px] focus:border-[#1D63ED] focus:bg-white focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  placeholder="Role (e.g. Founder)"
                  className="rounded-xl border border-gray-200 bg-[#FAFAFB] px-3.5 py-2 text-[13.5px] focus:border-[#1D63ED] focus:bg-white focus:outline-none"
                />
                <select
                  value={newSource}
                  onChange={(e) => setNewSource(e.target.value as AcquisitionSource)}
                  className="rounded-xl border border-gray-200 bg-[#FAFAFB] px-3 py-2 text-[13px] focus:border-[#1D63ED] focus:outline-none"
                >
                  {SOURCES.filter((s) => s !== 'All').map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as MemberStatus)}
                  className="rounded-xl border border-gray-200 bg-[#FAFAFB] px-3 py-2 text-[13px] focus:border-[#1D63ED] focus:outline-none"
                >
                  <option value="Active">Official EEC Member</option>
                  <option value="Pending">Registered · Pending</option>
                  <option value="Mentor">EEC Mentor</option>
                  <option value="Visitor">First-Time Guest / Visitor</option>
                </select>
              </div>
              <textarea
                rows={2}
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                placeholder="Notes about this member..."
                className="w-full rounded-xl border border-gray-200 bg-[#FAFAFB] px-3.5 py-2 text-[13.5px] focus:border-[#1D63ED] focus:bg-white focus:outline-none resize-none"
              />
              <button
                type="submit"
                className="w-full rounded-full bg-[#141518] hover:bg-[#1F2127] text-white py-2.5 text-[14px] font-semibold cursor-pointer"
              >
                Save Member
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
