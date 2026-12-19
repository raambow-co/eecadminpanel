import React, { useState, useMemo } from 'react';
import {
  Plus,
  Calendar,
  Clock,
  MapPin,
  Users,
  CheckCircle2,
  Trash2,
  X,
  Download,
  UserCheck,
  Lock,
  Edit3,
} from 'lucide-react';
import { AdminEvent, EventAttendee, EventStatus, EventAccessLevel } from '../data/adminData';

interface EventsViewProps {
  events: AdminEvent[];
  attendees: EventAttendee[];
  openPlannerTrigger?: boolean;
  onConsumePlannerTrigger?: () => void;
  onCreateEvent: (event: Omit<AdminEvent, 'id'>) => void;
  onUpdateEvent: (id: string, updates: Partial<AdminEvent>) => void;
  onDeleteEvent: (id: string) => void;
  onToggleCheckIn: (attendeeId: string) => void;
}

export const EventsView: React.FC<EventsViewProps> = ({
  events,
  attendees,
  openPlannerTrigger,
  onConsumePlannerTrigger,
  onCreateEvent,
  onUpdateEvent,
  onDeleteEvent,
  onToggleCheckIn,
}) => {
  const [plannerOpen, setPlannerOpen] = useState(Boolean(openPlannerTrigger));
  const [editingEvent, setEditingEvent] = useState<AdminEvent | null>(null);
  const [rosterEvent, setRosterEvent] = useState<AdminEvent | null>(null);

  // Planner Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Open Community Meet');
  const [accessLevel, setAccessLevel] = useState<EventAccessLevel>('open');
  const [date, setDate] = useState('2026-12-20');
  const [time, setTime] = useState('8:00 AM – 9:30 AM IST');
  const [venue, setVenue] = useState('EEC Chapter Hub, Eluru');
  const [capacity, setCapacity] = useState(40);
  const [speaker, setSpeaker] = useState('');
  const [status, setStatus] = useState<EventStatus>('Published');
  const [description, setDescription] = useState('');
  const [agendaText, setAgendaText] = useState('');

  React.useEffect(() => {
    if (openPlannerTrigger) {
      openNewPlanner();
      onConsumePlannerTrigger?.();
    }
  }, [openPlannerTrigger, onConsumePlannerTrigger]);

  function openNewPlanner() {
    setEditingEvent(null);
    setTitle('');
    setCategory('Open Community Meet');
    setAccessLevel('open');
    setDate('2026-12-20');
    setTime('8:00 AM – 9:30 AM IST');
    setVenue('EEC Chapter Hub, Eluru');
    setCapacity(40);
    setSpeaker('');
    setStatus('Published');
    setDescription('');
    setAgendaText('5:30 PM — Welcome & Networking\n6:15 PM — Keynote & Roundtable\n7:30 PM — Open Q&A');
    setPlannerOpen(true);
  }

  function openEditPlanner(evt: AdminEvent) {
    setEditingEvent(evt);
    setTitle(evt.title);
    setCategory(evt.category);
    setAccessLevel(evt.accessLevel || 'open');
    setDate(evt.date);
    setTime(evt.time);
    setVenue(evt.venue);
    setCapacity(evt.capacity);
    setSpeaker(evt.speaker);
    setStatus(evt.status);
    setDescription(evt.description);
    setAgendaText(evt.agenda.join('\n'));
    setPlannerOpen(true);
  }

  const handleSaveEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const agenda = agendaText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    if (editingEvent) {
      onUpdateEvent(editingEvent.id, {
        title: title.trim(),
        category,
        accessLevel,
        date,
        time,
        venue,
        capacity: Number(capacity) || 30,
        speaker: speaker.trim() || 'EEC Leadership',
        status,
        description: description.trim(),
        agenda,
      });
    } else {
      onCreateEvent({
        title: title.trim(),
        category,
        accessLevel,
        date,
        time,
        venue,
        capacity: Number(capacity) || 30,
        speaker: speaker.trim() || 'EEC Leadership',
        status,
        description: description.trim(),
        agenda,
      });
    }
    setPlannerOpen(false);
  };

  const exportRosterCsv = (evt: AdminEvent, list: EventAttendee[]) => {
    const headers = ['Name', 'Email', 'Phone', 'Source', 'Checked In', 'Registered At'];
    const rows = list.map((a) =>
      [a.name, a.email, a.phone, a.source, a.checkedIn ? 'Yes' : 'No', a.registeredAt]
        .map((v) => `"${v.replace(/"/g, '""')}"`)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${evt.id}-attendees.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const attendeesByEvent = useMemo(() => {
    const map = new Map<string, EventAttendee[]>();
    for (const att of attendees) {
      const list = map.get(att.eventId);
      if (list) {
        list.push(att);
      } else {
        map.set(att.eventId, [att]);
      }
    }
    return map;
  }, [attendees]);

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4">
        <div>
          <h2 className="text-[21px] sm:text-[24px] font-extrabold text-[#141518]">
            Upcoming Events Planner
          </h2>
          <p className="text-[13px] sm:text-[13.5px] text-[#52525B]">
            Plan meetups, pitch nights &amp; workshops, set agendas, and check in registered attendees.
          </p>
        </div>

        <button
          type="button"
          onClick={openNewPlanner}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-full bg-[#141518] hover:bg-[#1F2127] text-white px-5 py-2.5 text-[13.5px] font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Plan New Event</span>
        </button>
      </div>

      {/* Events Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {events.map((evt) => {
          const evtAttendees = attendeesByEvent.get(evt.id) || [];
          const checkedCount = evtAttendees.filter((a) => a.checkedIn).length;
          const fillPct = Math.min(100, Math.round((evtAttendees.length / Math.max(1, evt.capacity)) * 100));

          return (
            <div key={evt.id} className="card-surface rounded-2xl sm:rounded-3xl p-5 sm:p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full ${
                      evt.accessLevel === 'core'
                        ? 'bg-rose-50 text-rose-700'
                        : evt.accessLevel === 'member'
                        ? 'bg-amber-50 text-amber-800'
                        : 'bg-blue-50 text-[#1D63ED]'
                    }`}
                  >
                    {evt.accessLevel && evt.accessLevel !== 'open' && <Lock className="w-3 h-3" />}
                    <span>{evt.category}</span>
                  </span>

                  <div className="flex items-center gap-2">
                    <select
                      value={evt.status}
                      onChange={(e) =>
                        onUpdateEvent(evt.id, { status: e.target.value as EventStatus })
                      }
                      aria-label="Event status"
                      className={`text-[11.5px] font-bold rounded-full px-2.5 py-1 border cursor-pointer focus:outline-none ${
                        evt.status === 'Published'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : evt.status === 'Draft'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-gray-100 text-gray-600 border-gray-200'
                      }`}
                    >
                      <option value="Published">Published</option>
                      <option value="Draft">Draft</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                <h3 className="mt-4 text-[20px] font-extrabold text-[#141518]">
                  {evt.title}
                </h3>
                <p className="mt-1.5 text-[13.5px] text-[#52525B] leading-relaxed">
                  {evt.description}
                </p>

                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[12.5px] text-[#374151] bg-[#FAFAFB] rounded-2xl p-3.5 border border-gray-200/70">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-[#1D63ED]" />
                    <span className="font-semibold">{evt.date}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-gray-400" />
                    <span>{evt.time}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-gray-400" />
                    <span>{evt.venue}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-3.5 h-3.5 text-gray-400" />
                    <span>Host: {evt.speaker}</span>
                  </div>
                </div>

                {/* Capacity Bar */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-[12px] font-semibold mb-1.5">
                    <span className="text-[#52525B]">
                      Registrations: <strong className="text-[#141518]">{evtAttendees.length} / {evt.capacity}</strong>
                    </span>
                    <span className="text-emerald-600">{checkedCount} checked in</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-gray-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#1D63ED]"
                      style={{ width: `${Math.max(fillPct, 4)}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setRosterEvent(evt)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#141518] hover:bg-[#1F2127] text-white px-4 py-2 text-[12.5px] font-semibold cursor-pointer"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Attendee Roster ({evtAttendees.length})</span>
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditPlanner(evt)}
                    aria-label={`Edit ${evt.title}`}
                    className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 text-[#374151] cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteEvent(evt.id)}
                    aria-label={`Delete ${evt.title}`}
                    className="p-2 rounded-full bg-gray-100 hover:bg-rose-50 text-gray-500 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
        {events.length === 0 && (
          <div className="lg:col-span-2 card-surface rounded-2xl sm:rounded-3xl p-10 text-center text-[13.5px] text-[#6B7280]">
            No events planned yet. Click &ldquo;Plan New Event&rdquo; to create your first event.
          </div>
        )}
      </div>

      {/* All Live Event Registrations Table (Always visible even if event doc isn't created yet) */}
      <div className="card-surface rounded-2xl sm:rounded-3xl overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-[17px] sm:text-[18px] font-extrabold text-[#141518]">
              All Live Event Registrations ({attendees.length})
            </h3>
            <p className="text-[12.5px] text-[#52525B] mt-0.5">
              Every registration synced from Firestore appears here immediately — no data is ever hidden or deleted.
            </p>
          </div>
          {attendees.length > 0 && (
            <button
              type="button"
              onClick={() =>
                exportRosterCsv(
                  {
                    id: 'all-eec-registrations',
                    title: 'All Registrations',
                    category: '',
                    date: '',
                    time: '',
                    venue: '',
                    capacity: 0,
                    speaker: '',
                    status: 'Published',
                    description: '',
                    agenda: [],
                  },
                  attendees
                )
              }
              className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 px-3.5 py-1.5 text-[12px] font-semibold text-[#374151] hover:bg-gray-50 cursor-pointer self-start sm:self-auto"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export All CSV</span>
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAFAFB] border-b border-gray-200/80 text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                <th className="py-3 px-5">Attendee</th>
                <th className="py-3 px-4">Phone</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Event</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-[13px]">
              {attendees.map((att) => (
                <tr key={att.id} className="hover:bg-[#FAFAFB]">
                  <td className="py-3.5 px-5">
                    <div className="font-bold text-[#141518]">{att.name}</div>
                    <div className="text-[12px] text-[#6B7280]">{att.email}</div>
                  </td>
                  <td className="py-3.5 px-4 text-[#374151] whitespace-nowrap">
                    {att.phone || '—'}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center rounded-full bg-blue-50 text-[#1D63ED] px-2.5 py-0.5 text-[11.5px] font-semibold whitespace-nowrap">
                      {att.category || 'Entrepreneur'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-[#374151]">
                    {att.eventTitle || att.eventId || 'EEC Event'}
                  </td>
                  <td className="py-3.5 px-4 text-[#6B7280] whitespace-nowrap">
                    {att.registeredAt}
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <button
                      type="button"
                      onClick={() => onToggleCheckIn(att.id)}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11.5px] font-semibold cursor-pointer ${
                        att.checkedIn
                          ? 'bg-emerald-600 text-white'
                          : 'bg-gray-100 hover:bg-gray-200 text-[#374151]'
                      }`}
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      <span>{att.checkedIn ? 'Checked In' : 'Check In'}</span>
                    </button>
                  </td>
                </tr>
              ))}
              {attendees.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[13.5px] text-[#6B7280]">
                    No event registrations synced yet. Sign in with Google Admin and click &ldquo;Sync Live Data&rdquo;.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Event Modal */}
      {plannerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setPlannerOpen(false)}
        >
          <div
            className="relative w-full max-w-xl max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white border border-gray-200 p-5 sm:p-7 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPlannerOpen(false)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-[20px] font-extrabold text-[#141518]">
              {editingEvent ? 'Edit Event Plan' : 'Plan Upcoming EEC Event'}
            </h3>

            <form onSubmit={handleSaveEvent} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-[12px] font-semibold text-[#374151] mb-1">
                  Event Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Eluru D2C Founders Summit"
                  className="w-full rounded-xl border border-gray-200 bg-[#FAFAFB] px-3.5 py-2 text-[13.5px] focus:border-[#1D63ED] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[12px] font-semibold text-[#374151] mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCategory(val);
                      if (val === 'Core Team Only') setAccessLevel('core');
                      else if (val === 'Official Members Only') setAccessLevel('member');
                      else setAccessLevel('open');
                    }}
                    className="w-full rounded-xl border border-gray-200 bg-[#FAFAFB] px-3 py-2 text-[13px] focus:border-[#1D63ED] focus:outline-none"
                  >
                    <option>Open Community Meet</option>
                    <option>Official Members Only</option>
                    <option>Core Team Only</option>
                    <option>Business Networking</option>
                    <option>Entrepreneurial Development</option>
                    <option>Student Empowerment</option>
                    <option>Knowledge Sharing</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#374151] mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-[#FAFAFB] px-3 py-2 text-[13px] focus:border-[#1D63ED] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#374151] mb-1">
                    Capacity
                  </label>
                  <input
                    type="number"
                    min={5}
                    value={capacity}
                    onChange={(e) => setCapacity(Number(e.target.value))}
                    className="w-full rounded-xl border border-gray-200 bg-[#FAFAFB] px-3 py-2 text-[13px] focus:border-[#1D63ED] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-semibold text-[#374151] mb-1">
                    Time Window
                  </label>
                  <input
                    type="text"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-[#FAFAFB] px-3.5 py-2 text-[13.5px] focus:border-[#1D63ED] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#374151] mb-1">
                    Venue
                  </label>
                  <input
                    type="text"
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-[#FAFAFB] px-3.5 py-2 text-[13.5px] focus:border-[#1D63ED] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-semibold text-[#374151] mb-1">
                    Speaker / Host
                  </label>
                  <input
                    type="text"
                    value={speaker}
                    onChange={(e) => setSpeaker(e.target.value)}
                    placeholder="Narasimha Reddy"
                    className="w-full rounded-xl border border-gray-200 bg-[#FAFAFB] px-3.5 py-2 text-[13.5px] focus:border-[#1D63ED] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#374151] mb-1">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as EventStatus)}
                    className="w-full rounded-xl border border-gray-200 bg-[#FAFAFB] px-3 py-2 text-[13px] focus:border-[#1D63ED] focus:outline-none"
                  >
                    <option value="Published">Published</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#374151] mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What members will gain from attending..."
                  className="w-full rounded-xl border border-gray-200 bg-[#FAFAFB] px-3.5 py-2 text-[13.5px] focus:border-[#1D63ED] focus:outline-none resize-none"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#374151] mb-1">
                  Event Agenda (one line per item)
                </label>
                <textarea
                  rows={3}
                  value={agendaText}
                  onChange={(e) => setAgendaText(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-[#FAFAFB] px-3.5 py-2 text-[13px] focus:border-[#1D63ED] focus:outline-none resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-full bg-[#141518] hover:bg-[#1F2127] text-white py-2.5 text-[14px] font-semibold cursor-pointer"
              >
                {editingEvent ? 'Save Event Changes' : 'Create & Save Event'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Attendee Roster & Check-in Modal */}
      {rosterEvent && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setRosterEvent(null)}
        >
          <div
            className="relative w-full max-w-2xl max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white border border-gray-200 p-5 sm:p-7 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setRosterEvent(null)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pr-8">
              <div>
                <h3 className="text-[20px] font-extrabold text-[#141518]">
                  {rosterEvent.title}
                </h3>
                <p className="text-[13px] text-[#52525B]">
                  {rosterEvent.date} · {rosterEvent.venue}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  exportRosterCsv(
                    rosterEvent,
                    attendees.filter((a) => a.eventId === rosterEvent.id)
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 px-3.5 py-1.5 text-[12px] font-semibold text-[#374151] hover:bg-gray-50 cursor-pointer self-start"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Roster</span>
              </button>
            </div>

            <div className="mt-5 max-h-[340px] overflow-y-auto divide-y divide-gray-100 border border-gray-200/80 rounded-2xl">
              {(attendeesByEvent.get(rosterEvent.id) || []).map((att) => (
                <div
                  key={att.id}
                  className="p-3.5 sm:p-4 flex items-center justify-between gap-3 hover:bg-[#FAFAFB]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-[14px] text-[#141518] truncate">
                      {att.name}
                    </div>
                    <div className="text-[12px] text-[#6B7280] truncate">
                      {att.email} · {att.source}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleCheckIn(att.id)}
                    className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3 sm:px-3.5 py-1.5 text-[12px] font-semibold cursor-pointer transition-colors ${
                      att.checkedIn
                        ? 'bg-emerald-600 text-white'
                        : 'bg-gray-100 hover:bg-gray-200 text-[#374151]'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{att.checkedIn ? 'Checked In' : 'Check In'}</span>
                  </button>
                </div>
              ))}
              {(attendeesByEvent.get(rosterEvent.id) || []).length === 0 && (
                <div className="p-8 text-center text-[13.5px] text-[#6B7280]">
                  No registrations for this event yet.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
