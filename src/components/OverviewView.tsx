import React from 'react';
import {
  Users,
  Calendar,
  Ticket,
  MessageSquare,
  TrendingUp,
  ArrowUpRight,
  CheckCircle2,
} from 'lucide-react';
import {
  MemberRecord,
  AdminEvent,
  EventAttendee,
  InquiryRecord,
  AcquisitionSource,
} from '../data/adminData';

interface OverviewViewProps {
  members: MemberRecord[];
  events: AdminEvent[];
  attendees: EventAttendee[];
  inquiries: InquiryRecord[];
  onNavigate: (tab: 'members' | 'events' | 'inquiries' | 'businesses') => void;
  onPlanEvent: () => void;
}

const SOURCE_COLORS: Record<AcquisitionSource, string> = {
  'Founder Referral': '#1D63ED',
  'Instagram Reels': '#E1306C',
  'Direct Website': '#10B981',
  'Campus Outreach': '#8B5CF6',
  'Chapter Meetup': '#F59E0B',
};

const GROWTH_BARS = [
  { month: 'Jul', count: 24 },
  { month: 'Aug', count: 42 },
  { month: 'Sep', count: 68 },
  { month: 'Oct', count: 95 },
  { month: 'Nov', count: 126 },
  { month: 'Dec', count: 158 },
];

export const OverviewView: React.FC<OverviewViewProps> = ({
  members,
  events,
  attendees,
  inquiries,
  onNavigate,
  onPlanEvent,
}) => {
  const newInquiriesCount = inquiries.filter((i) => i.status === 'New').length;
  const publishedEventsCount = events.filter((e) => e.status === 'Published').length;
  const checkedInCount = attendees.filter((a) => a.checkedIn).length;

  // Calculate how members are coming (acquisition channels)
  const sourceMap = members.reduce<Record<string, number>>((acc, m) => {
    acc[m.source] = (acc[m.source] || 0) + 1;
    return acc;
  }, {});

  const sourcesList = (Object.keys(SOURCE_COLORS) as AcquisitionSource[])
    .map((source) => ({
      source,
      count: sourceMap[source] || 0,
      pct: members.length ? Math.round(((sourceMap[source] || 0) / members.length) * 100) : 0,
      color: SOURCE_COLORS[source],
    }))
    .sort((a, b) => b.count - a.count);

  const maxBar = Math.max(...GROWTH_BARS.map((b) => b.count));

  return (
    <div className="space-y-6">
      {/* Top Hero Banner */}
      <div className="dark-card-surface rounded-3xl p-6 sm:p-8 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[11.5px] font-semibold text-blue-300">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>EEC 2.0 Live Ecosystem Pulse</span>
          </span>
          <h2 className="mt-3 text-[24px] sm:text-[30px] font-extrabold tracking-tight">
            Eluru Entrepreneur Club Command Center
          </h2>
          <p className="mt-1.5 text-[14px] text-gray-300 max-w-2xl">
            Track member acquisition channels, plan upcoming meetups &amp; pitch nights, check in attendees, and manage member business inquiries in one place.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onPlanEvent}
            className="inline-flex items-center gap-2 rounded-full bg-white text-[#141518] hover:bg-gray-100 px-5 py-2.5 text-[13.5px] font-bold transition-colors cursor-pointer"
          >
            <Calendar className="w-4 h-4 text-[#1D63ED]" />
            <span>Plan New Event</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('members')}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white px-4 py-2.5 text-[13.5px] font-semibold transition-colors cursor-pointer"
          >
            <span>View Members</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <button
          type="button"
          onClick={() => onNavigate('members')}
          className="card-surface rounded-2xl p-5 text-left hover:border-gray-300 transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-[12.5px] font-semibold text-[#6B7280]">Total Tracked Members</span>
            <span className="w-9 h-9 rounded-xl bg-blue-50 text-[#1D63ED] flex items-center justify-center">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 text-[30px] font-extrabold text-[#141518]">{members.length}</div>
          <div className="mt-1 text-[12px] font-semibold text-emerald-600">
            {members.filter((m) => m.status === 'Pending').length} pending approval
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('events')}
          className="card-surface rounded-2xl p-5 text-left hover:border-gray-300 transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-[12.5px] font-semibold text-[#6B7280]">Planned Events</span>
            <span className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 text-[30px] font-extrabold text-[#141518]">{events.length}</div>
          <div className="mt-1 text-[12px] font-semibold text-[#52525B]">
            {publishedEventsCount} live on website
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('events')}
          className="card-surface rounded-2xl p-5 text-left hover:border-gray-300 transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-[12.5px] font-semibold text-[#6B7280]">Event Registrations</span>
            <span className="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
              <Ticket className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 text-[30px] font-extrabold text-[#141518]">{attendees.length}</div>
          <div className="mt-1 text-[12px] font-semibold text-emerald-600">
            {checkedInCount} checked in so far
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('inquiries')}
          className="card-surface rounded-2xl p-5 text-left hover:border-gray-300 transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-[12.5px] font-semibold text-[#6B7280]">Inquiries &amp; Call Bookings</span>
            <span className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <MessageSquare className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 text-[30px] font-extrabold text-[#141518]">{inquiries.length}</div>
          <div className="mt-1 text-[12px] font-semibold text-rose-600">
            {newInquiriesCount} new awaiting reply
          </div>
        </button>
      </div>

      {/* Middle Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* How Members Are Coming (Acquisition Channels) */}
        <div className="lg:col-span-6 card-surface rounded-3xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-[17px] font-bold text-[#141518]">
                How Members Are Coming
              </h3>
              <p className="text-[12.5px] text-[#6B7280] mt-0.5">
                Acquisition channels driving new EEC signups &amp; event registrations
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('members')}
              className="text-[12.5px] font-semibold text-[#1D63ED] hover:underline cursor-pointer"
            >
              Details
            </button>
          </div>

          <div className="mt-6 space-y-4">
            {sourcesList.map((item) => (
              <div key={item.source}>
                <div className="flex items-center justify-between text-[13px] font-semibold mb-1.5">
                  <span className="text-[#374151]">{item.source}</span>
                  <span className="text-[#141518]">
                    {item.count} members ({item.pct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-gray-100 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.max(item.pct, 6)}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Community Growth Chart */}
        <div className="lg:col-span-6 card-surface rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-[17px] font-bold text-[#141518]">
              EEC Ecosystem Growth (6 Months)
            </h3>
            <p className="text-[12.5px] text-[#6B7280] mt-0.5">
              Cumulative founders, innovators, and student builders in Eluru
            </p>
          </div>

          <div className="mt-8 flex items-end justify-between gap-3 h-[190px] pt-4">
            {GROWTH_BARS.map((bar) => {
              const heightPct = Math.round((bar.count / maxBar) * 100);
              return (
                <div key={bar.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[11px] font-bold text-[#374151]">{bar.count}</span>
                  <div className="w-full max-w-[44px] bg-gray-100 rounded-t-xl h-full flex items-end overflow-hidden">
                    <div
                      className="w-full rounded-t-xl bg-gradient-to-t from-[#1D63ED] to-[#60A5FA] transition-all duration-500"
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-[11.5px] font-semibold text-[#6B7280]">{bar.month}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Row: Upcoming Events Snapshot + Latest Inquiries */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 card-surface rounded-3xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[17px] font-bold text-[#141518]">Upcoming Events</h3>
            <button
              type="button"
              onClick={() => onNavigate('events')}
              className="text-[12.5px] font-semibold text-[#1D63ED] hover:underline cursor-pointer"
            >
              Manage Planner
            </button>
          </div>
          <div className="space-y-3">
            {events.slice(0, 3).map((evt) => {
              const regCount = attendees.filter((a) => a.eventId === evt.id).length;
              return (
                <div
                  key={evt.id}
                  className="rounded-2xl bg-[#FAFAFB] border border-gray-200/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[14.5px] font-bold text-[#141518]">{evt.title}</span>
                      <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {evt.status}
                      </span>
                    </div>
                    <p className="text-[12.5px] text-[#6B7280] mt-1">
                      {evt.date} · {evt.time} · {evt.venue}
                    </p>
                  </div>
                  <div className="text-left sm:text-right shrink-0">
                    <div className="text-[14px] font-extrabold text-[#141518]">
                      {regCount} / {evt.capacity}
                    </div>
                    <div className="text-[11px] text-[#6B7280]">Registered</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 card-surface rounded-3xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[17px] font-bold text-[#141518]">Latest Activity</h3>
            <button
              type="button"
              onClick={() => onNavigate('inquiries')}
              className="text-[12.5px] font-semibold text-[#1D63ED] hover:underline cursor-pointer"
            >
              View All
            </button>
          </div>
          <div className="space-y-3">
            {inquiries.slice(0, 4).map((inq) => (
              <div
                key={inq.id}
                className="rounded-2xl bg-[#FAFAFB] border border-gray-200/80 p-3.5 flex items-start gap-3"
              >
                <CheckCircle2 className="w-4 h-4 text-[#1D63ED] mt-0.5 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13.5px] font-bold text-[#141518] truncate">
                      {inq.name}
                    </span>
                    <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-white border border-gray-200 text-[#374151]">
                      {inq.type}
                    </span>
                  </div>
                  <p className="text-[12px] text-[#52525B] mt-0.5 truncate">{inq.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
