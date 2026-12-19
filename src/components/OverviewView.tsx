import React, { useMemo } from 'react';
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

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const OverviewView: React.FC<OverviewViewProps> = ({
  members,
  events,
  attendees,
  inquiries,
  onNavigate,
  onPlanEvent,
}) => {
  const newInquiriesCount = useMemo(
    () => inquiries.filter((i) => i.status === 'New').length,
    [inquiries]
  );
  const publishedEventsCount = useMemo(
    () => events.filter((e) => e.status === 'Published').length,
    [events]
  );
  const checkedInCount = useMemo(
    () => attendees.filter((a) => a.checkedIn).length,
    [attendees]
  );
  const officialMembersCount = useMemo(
    () => members.filter((m) => m.status === 'Active' || m.status === 'Mentor').length,
    [members]
  );
  const guestVisitorsCount = useMemo(
    () => members.filter((m) => m.status === 'Visitor').length,
    [members]
  );
  const pendingMembersCount = useMemo(
    () => members.filter((m) => m.status === 'Pending').length,
    [members]
  );

  // Calculate how members are coming (acquisition channels)
  const sourcesList = useMemo(() => {
    const sourceMap = members.reduce<Record<string, number>>((acc, m) => {
      acc[m.source] = (acc[m.source] || 0) + 1;
      return acc;
    }, {});

    return (Object.keys(SOURCE_COLORS) as AcquisitionSource[])
      .map((source) => ({
        source,
        count: sourceMap[source] || 0,
        pct: members.length ? Math.round(((sourceMap[source] || 0) / members.length) * 100) : 0,
        color: SOURCE_COLORS[source],
      }))
      .sort((a, b) => b.count - a.count);
  }, [members]);

  const growthBars = useMemo(() => {
    const now = new Date();
    const buckets: { key: string; month: string; count: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      buckets.push({ key, month: MONTH_NAMES[d.getMonth()], count: 0 });
    }
    for (const m of members) {
      const ym = m.joinedDate?.slice(0, 7);
      const bucket = buckets.find((b) => b.key === ym);
      if (bucket) bucket.count += 1;
    }
    return buckets;
  }, [members]);

  const maxBar = Math.max(1, ...growthBars.map((b) => b.count));

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Top Hero Banner */}
      <div className="dark-card-surface rounded-2xl sm:rounded-3xl p-5 sm:p-8 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-5 sm:gap-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[11px] sm:text-[11.5px] font-semibold text-blue-300">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>EEC 2.0 Live Ecosystem Pulse</span>
          </span>
          <h2 className="mt-3 text-[21px] sm:text-[30px] leading-tight font-extrabold tracking-tight">
            Eluru Entrepreneur Club Command Center
          </h2>
          <p className="mt-1.5 text-[13px] sm:text-[14px] text-gray-300 max-w-2xl leading-relaxed">
            Track member acquisition channels, plan upcoming meetups &amp; pitch nights, check in attendees, and manage member business inquiries in one place.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onPlanEvent}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-white text-[#141518] hover:bg-gray-100 active:scale-[0.99] px-5 py-2.5 text-[13.5px] font-bold transition-all cursor-pointer"
          >
            <Calendar className="w-4 h-4 text-[#1D63ED]" />
            <span>Plan New Event</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('members')}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-white/10 hover:bg-white/20 active:scale-[0.99] border border-white/15 text-white px-4 py-2.5 text-[13.5px] font-semibold transition-all cursor-pointer"
          >
            <span>View Members</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-5">
        <button
          type="button"
          onClick={() => onNavigate('members')}
          className="card-surface rounded-2xl p-4 sm:p-5 text-left hover:border-gray-300 active:scale-[0.99] transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11.5px] sm:text-[12.5px] font-semibold text-[#6B7280] leading-tight">Official EEC Members</span>
            <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-blue-50 text-[#1D63ED] flex items-center justify-center shrink-0">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2.5 sm:mt-3 text-[24px] sm:text-[30px] font-extrabold text-[#141518] leading-none">{officialMembersCount}</div>
          <div className="mt-1.5 text-[11px] sm:text-[12px] font-semibold text-amber-700">
            {guestVisitorsCount} guests · {pendingMembersCount} pending
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('events')}
          className="card-surface rounded-2xl p-4 sm:p-5 text-left hover:border-gray-300 active:scale-[0.99] transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11.5px] sm:text-[12.5px] font-semibold text-[#6B7280] leading-tight">Planned Events</span>
            <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <Calendar className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2.5 sm:mt-3 text-[24px] sm:text-[30px] font-extrabold text-[#141518] leading-none">{events.length}</div>
          <div className="mt-1.5 text-[11px] sm:text-[12px] font-semibold text-[#52525B]">
            {publishedEventsCount} live on website
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('events')}
          className="card-surface rounded-2xl p-4 sm:p-5 text-left hover:border-gray-300 active:scale-[0.99] transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11.5px] sm:text-[12.5px] font-semibold text-[#6B7280] leading-tight">Registrations</span>
            <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
              <Ticket className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2.5 sm:mt-3 text-[24px] sm:text-[30px] font-extrabold text-[#141518] leading-none">{attendees.length}</div>
          <div className="mt-1.5 text-[11px] sm:text-[12px] font-semibold text-emerald-600">
            {checkedInCount} checked in
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('inquiries')}
          className="card-surface rounded-2xl p-4 sm:p-5 text-left hover:border-gray-300 active:scale-[0.99] transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11.5px] sm:text-[12.5px] font-semibold text-[#6B7280] leading-tight">Inquiries &amp; Calls</span>
            <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <MessageSquare className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2.5 sm:mt-3 text-[24px] sm:text-[30px] font-extrabold text-[#141518] leading-none">{inquiries.length}</div>
          <div className="mt-1.5 text-[11px] sm:text-[12px] font-semibold text-rose-600">
            {newInquiriesCount} awaiting reply
          </div>
        </button>
      </div>

      {/* Middle Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
        {/* How Members Are Coming (Acquisition Channels) */}
        <div className="lg:col-span-6 card-surface rounded-2xl sm:rounded-3xl p-5 sm:p-6">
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
                      width: item.count > 0 ? `${Math.max(item.pct, 6)}%` : '0%',
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Community Growth Chart */}
        <div className="lg:col-span-6 card-surface rounded-2xl sm:rounded-3xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-[17px] font-bold text-[#141518]">
              EEC Ecosystem Growth (6 Months)
            </h3>
            <p className="text-[12.5px] text-[#6B7280] mt-0.5">
              Cumulative founders, innovators, and student builders in Eluru
            </p>
          </div>

          <div className="mt-6 sm:mt-8 flex items-end justify-between gap-2 sm:gap-3 h-[170px] sm:h-[190px] pt-4">
            {growthBars.map((bar) => {
              const heightPct = bar.count > 0 ? Math.max(8, Math.round((bar.count / maxBar) * 100)) : 0;
              return (
                <div key={bar.key} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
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
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
        <div className="lg:col-span-7 card-surface rounded-2xl sm:rounded-3xl p-5 sm:p-6">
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
            {events.length === 0 && (
              <div className="rounded-2xl bg-[#FAFAFB] border border-gray-200/80 p-6 text-center text-[13px] text-[#6B7280]">
                No upcoming events planned yet.
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 card-surface rounded-2xl sm:rounded-3xl p-5 sm:p-6">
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
            {inquiries.length === 0 && (
              <div className="rounded-2xl bg-[#FAFAFB] border border-gray-200/80 p-6 text-center text-[13px] text-[#6B7280]">
                No inquiries or activity yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
