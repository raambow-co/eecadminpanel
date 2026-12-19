import React, { useState, useEffect, useMemo, useCallback, lazy, Suspense } from 'react';
import {
  LayoutDashboard,
  Users,
  Calendar,
  MessageSquare,
  Building2,
  LogOut,
  RefreshCw,
  ExternalLink,
  Menu,
  X,
} from 'lucide-react';
import { signOut } from 'firebase/auth';
import {
  auth,
  fetchCollectionSafe,
  addDocumentSafe,
  upsertMemberByEmailSafe,
  updateDocumentSafe,
  deleteDocumentSafe,
} from './lib/firebase';
import {
  MemberRecord,
  MemberStatus,
  AdminEvent,
  EventAttendee,
  InquiryRecord,
  InquiryStatus,
  AdminBusiness,
  EventStatus,
  EventAccessLevel,
} from './data/adminData';
const AdminLogin = lazy(() =>
  import('./components/AdminLogin').then((m) => ({ default: m.AdminLogin }))
);
const OverviewView = lazy(() =>
  import('./components/OverviewView').then((m) => ({ default: m.OverviewView }))
);
const MembersView = lazy(() =>
  import('./components/MembersView').then((m) => ({ default: m.MembersView }))
);
const EventsView = lazy(() =>
  import('./components/EventsView').then((m) => ({ default: m.EventsView }))
);
const InquiriesView = lazy(() =>
  import('./components/InquiriesView').then((m) => ({ default: m.InquiriesView }))
);
const BusinessesView = lazy(() =>
  import('./components/BusinessesView').then((m) => ({ default: m.BusinessesView }))
);

const ViewFallback: React.FC = () => (
  <div className="flex items-center justify-center py-20">
    <div className="flex items-center gap-2.5 rounded-full bg-white border border-gray-200 px-4 py-2 text-[13px] font-semibold text-[#52525B] shadow-sm">
      <span className="w-2 h-2 rounded-full bg-[#1D63ED] animate-pulse" />
      <span>Loading view...</span>
    </div>
  </div>
);

type AdminTab = 'overview' | 'members' | 'events' | 'inquiries' | 'businesses';

const ADMIN_SESSION_KEY = 'eec_admin_session';

export const App: React.FC = () => {
  const [adminUser, setAdminUser] = useState<{ email: string; name: string } | null>(() => {
    try {
      const saved = localStorage.getItem(ADMIN_SESSION_KEY);
      return saved ? (JSON.parse(saved) as { email: string; name: string }) : null;
    } catch {
      return null;
    }
  });

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [planEventTrigger, setPlanEventTrigger] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const [members, setMembers] = useState<MemberRecord[]>([]);
  const [events, setEvents] = useState<AdminEvent[]>([]);
  const [attendees, setAttendees] = useState<EventAttendee[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [businesses, setBusinesses] = useState<AdminBusiness[]>([]);

  const syncFromFirebase = useCallback(async () => {
    setSyncing(true);
    try {
      const [
        remoteMembers,
        remoteEvents,
        remoteRegs,
        remoteMembership,
        remoteCalls,
        remoteBizInq,
        remoteBusinesses,
      ] = await Promise.all([
        fetchCollectionSafe<{
          name?: string;
          email?: string;
          phone?: string;
          photoURL?: string;
          company?: string;
          role?: string;
          source?: string;
          status?: MemberStatus;
          joinedDate?: string;
          eventsAttended?: number;
          notes?: string;
        }>('members'),
        fetchCollectionSafe<{
          title?: string;
          category?: string;
          accessLevel?: EventAccessLevel;
          date?: string;
          time?: string;
          venue?: string;
          capacity?: number;
          speaker?: string;
          status?: EventStatus;
          description?: string;
          agenda?: string[];
        }>('events'),
        fetchCollectionSafe<{
          email?: string;
          name?: string;
          phone?: string;
          category?: string;
          company?: string;
          eventId?: string;
          eventTitle?: string;
          checkedIn?: boolean;
          registeredAt?: string;
        }>('event_registrations'),
        fetchCollectionSafe<{
          name?: string;
          email?: string;
          company?: string;
          budget?: string;
          message?: string;
          type?: string;
          status?: InquiryStatus;
        }>('membership_inquiries'),
        fetchCollectionSafe<{
          name?: string;
          email?: string;
          notes?: string;
          slotDay?: string;
          slotTime?: string;
          status?: InquiryStatus;
        }>('call_bookings'),
        fetchCollectionSafe<{
          businessName?: string;
          name?: string;
          email?: string;
          message?: string;
          status?: InquiryStatus;
        }>('business_inquiries'),
        fetchCollectionSafe<{
          name?: string;
          category?: string;
          founder?: string;
          phone?: string;
          email?: string;
          logo?: string;
          featured?: boolean;
          inquiriesCount?: number;
        }>('businesses'),
      ]);

      setMembers(
        remoteMembers.map((m) => {
          const rawStatus = String(m.status || '').trim().toLowerCase();
          const normalizedStatus: MemberStatus =
            rawStatus === 'active' || rawStatus === 'official'
              ? 'Active'
              : rawStatus === 'mentor'
              ? 'Mentor'
              : rawStatus === 'pending'
              ? 'Pending'
              : 'Visitor';

          return {
            id: m.id,
            name: m.name || 'EEC Guest',
            email: m.email || '',
            phone: m.phone || '',
            photoURL: m.photoURL,
            company: m.company || (normalizedStatus === 'Visitor' ? 'Website Visitor' : 'EEC Community'),
            role: m.role || (normalizedStatus === 'Visitor' ? 'First-Time Guest' : 'EEC Member'),
            source: (m.source as MemberRecord['source']) || 'Direct Website',
            status: normalizedStatus,
            joinedDate: m.joinedDate || new Date().toISOString().slice(0, 10),
            eventsAttended: m.eventsAttended ?? 0,
            notes: m.notes || '',
          };
        })
      );

      setEvents(
        remoteEvents.map((e) => ({
          id: e.id,
          title: e.title || 'EEC Event',
          category: e.category || 'Open Community Meet',
          accessLevel: e.accessLevel || (
            e.category?.toLowerCase().includes('core')
              ? 'core'
              : e.category?.toLowerCase().includes('official')
              ? 'member'
              : 'open'
          ),
          date: e.date || new Date().toISOString().slice(0, 10),
          time: e.time || '',
          venue: e.venue || 'Eluru',
          capacity: e.capacity ?? 40,
          speaker: e.speaker || 'EEC Leadership',
          status: e.status || 'Published',
          description: e.description || '',
          agenda: Array.isArray(e.agenda) ? e.agenda : [],
        }))
      );

      setAttendees(
        remoteRegs.map((r) => ({
          id: `fb-${r.id}`,
          eventId: r.eventId || '',
          eventTitle: r.eventTitle || 'EEC Event',
          name: r.name || 'EEC Member',
          email: r.email || '',
          phone: r.phone || '',
          category: r.category || '',
          company: r.company || '',
          source: 'Direct Website',
          checkedIn: Boolean(r.checkedIn),
          registeredAt: r.registeredAt || new Date().toISOString().slice(0, 10),
        }))
      );

      setInquiries([
        ...remoteMembership.map((m) => ({
          id: `fb-m-${m.id}`,
          type: (m.type === 'newsletter' ? 'Newsletter' : 'Membership') as InquiryRecord['type'],
          name: m.name || m.email || 'Subscriber',
          email: m.email || '',
          companyOrTarget: m.company || m.budget || 'EEC Website',
          detail: m.message || 'Subscribed to EEC Meetup Updates',
          status: m.status || ('New' as InquiryStatus),
          date: new Date().toISOString().slice(0, 10),
        })),
        ...remoteCalls.map((c) => ({
          id: `fb-c-${c.id}`,
          type: 'Call Booking' as const,
          name: c.name || 'Caller',
          email: c.email || '',
          companyOrTarget: [c.slotDay, c.slotTime].filter(Boolean).join(' · ') || '30-Min Intro Call',
          detail: c.notes || 'Requested 30-Min Intro Call',
          status: c.status || ('Scheduled' as InquiryStatus),
          date: new Date().toISOString().slice(0, 10),
        })),
        ...remoteBizInq.map((b) => ({
          id: `fb-b-${b.id}`,
          type: 'Business Card' as const,
          name: b.name || 'Lead',
          email: b.email || '',
          companyOrTarget: b.businessName || 'Member Business',
          detail: b.message || '',
          status: b.status || ('New' as InquiryStatus),
          date: new Date().toISOString().slice(0, 10),
        })),
      ]);

      setBusinesses(
        remoteBusinesses.map((b) => ({
          id: b.id,
          name: b.name || 'Member Business',
          category: b.category || 'Business & Advisory',
          founder: b.founder || 'EEC Member',
          phone: b.phone || '',
          email: b.email || '',
          logo: b.logo || '/eec-logo.png',
          featured: b.featured ?? true,
          inquiriesCount: b.inquiriesCount ?? 0,
        }))
      );
    } finally {
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    if (adminUser) {
      void syncFromFirebase();
    }
  }, [adminUser, syncFromFirebase]);

  const persistInquiryStatus = useCallback((id: string, status: InquiryStatus) => {
    if (id.startsWith('fb-m-')) {
      void updateDocumentSafe('membership_inquiries', id.slice(5), { status });
    } else if (id.startsWith('fb-c-')) {
      void updateDocumentSafe('call_bookings', id.slice(5), { status });
    } else if (id.startsWith('fb-b-')) {
      void updateDocumentSafe('business_inquiries', id.slice(5), { status });
    }
  }, []);

  const handleLogin = (email: string, name: string) => {
    const session = { email, name };
    setAdminUser(session);
    try {
      localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session));
    } catch {
      // ignore
    }
  };

  const handleLogout = () => {
    void signOut(auth).catch(() => {});
    setAdminUser(null);
    try {
      localStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // ignore
    }
  };

  const newInquiriesCount = useMemo(
    () => inquiries.filter((i) => i.status === 'New').length,
    [inquiries]
  );

  const navItems = useMemo<
    { id: AdminTab; label: string; shortLabel: string; icon: React.ReactNode; badge?: number }[]
  >(
    () => [
      { id: 'overview', label: 'Overview', shortLabel: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
      { id: 'members', label: 'Members CRM', shortLabel: 'Members', icon: <Users className="w-4 h-4" />, badge: members.length },
      { id: 'events', label: 'Event Planner', shortLabel: 'Events', icon: <Calendar className="w-4 h-4" />, badge: events.length },
      {
        id: 'inquiries',
        label: 'Inquiries & Calls',
        shortLabel: 'Inquiries',
        icon: <MessageSquare className="w-4 h-4" />,
        badge: newInquiriesCount || undefined,
      },
      { id: 'businesses', label: 'Businesses', shortLabel: 'Brands', icon: <Building2 className="w-4 h-4" />, badge: businesses.length },
    ],
    [members.length, events.length, newInquiriesCount, businesses.length]
  );

  if (!adminUser) {
    return (
      <Suspense fallback={<div className="min-h-[100dvh] bg-[#F6F7F9]" />}>
        <AdminLogin onSuccess={handleLogin} />
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#F6F7F9]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-gray-200/90 p-5 justify-between shrink-0">
        <div>
          <div className="flex items-center justify-between px-1 pb-5 border-b border-gray-100">
            <img
              src="/eec-logo.png"
              alt="EEC Admin"
              className="h-12 w-auto object-contain"
            />
            <span className="text-[10.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-[#1D63ED]">
              Admin
            </span>
          </div>

          <nav className="mt-6 space-y-1.5">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13.5px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#141518] text-white'
                      : 'text-[#4B5563] hover:bg-gray-100 hover:text-[#111827]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        active ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-gray-100 space-y-3">
          <a
            href="https://eec-web-9dc10.web.app"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl bg-[#FAFAFB] border border-gray-200/80 text-[12.5px] font-semibold text-[#374151] hover:text-[#111827]"
          >
            <span>Live EEC Website</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <div className="flex items-center justify-between px-1">
            <div className="min-w-0">
              <div className="text-[12.5px] font-bold text-[#141518] truncate">
                {adminUser.name}
              </div>
              <div className="text-[11px] text-[#6B7280] truncate">
                {adminUser.email}
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              className="p-2 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-gray-200/80 px-3.5 sm:px-8 py-3 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen((p) => !p)}
              className="lg:hidden p-2 rounded-xl border border-gray-200 bg-[#FAFAFB] text-gray-700 cursor-pointer shrink-0 active:scale-95 transition-transform"
              aria-label="Toggle menu"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <img
              src="/eec-logo.png"
              alt="EEC Admin"
              className="h-8 w-auto object-contain lg:hidden shrink-0"
            />
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
              <span className="text-[12px] sm:text-[12.5px] font-semibold text-[#374151] truncate">
                <span className="sm:hidden">EEC Live</span>
                <span className="hidden sm:inline">
                  Firebase Project: <strong className="text-[#141518]">eec-web-9dc10</strong>
                </span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void syncFromFirebase()}
              disabled={syncing}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FAFAFB] hover:bg-gray-100 active:scale-95 border border-gray-200 px-3 sm:px-3.5 py-1.5 text-[12px] sm:text-[12.5px] font-semibold text-[#374151] cursor-pointer transition-all"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              <span className="sm:hidden">{syncing ? 'Syncing...' : 'Sync'}</span>
              <span className="hidden sm:inline">{syncing ? 'Syncing...' : 'Sync Live Data'}</span>
            </button>
          </div>
        </header>

        {/* Mobile Nav Drawer */}
        {mobileNavOpen && (
          <div className="lg:hidden bg-white border-b border-gray-200 p-3.5 space-y-1.5 shadow-lg">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileNavOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13.5px] font-semibold ${
                  activeTab === item.id ? 'bg-[#141518] text-white' : 'text-[#4B5563] hover:bg-gray-50'
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                      activeTab === item.id ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            ))}

            <div className="pt-2.5 mt-2.5 border-t border-gray-100 space-y-2.5">
              <a
                href="https://eec-web-9dc10.web.app"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#FAFAFB] border border-gray-200/80 text-[13px] font-semibold text-[#374151]"
              >
                <span>Live EEC Website</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <div className="flex items-center justify-between px-2 py-1">
                <div className="min-w-0">
                  <div className="text-[13px] font-bold text-[#141518] truncate">
                    {adminUser.name}
                  </div>
                  <div className="text-[11.5px] text-[#6B7280] truncate">
                    {adminUser.email}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[12px] font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign out</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Active View */}
        <main className="flex-1 p-3.5 sm:p-8 pb-24 lg:pb-8 max-w-[1400px] w-full mx-auto">
          <Suspense fallback={<ViewFallback />}>
          {activeTab === 'overview' && (
            <OverviewView
              members={members}
              events={events}
              attendees={attendees}
              inquiries={inquiries}
              onNavigate={(tab) => setActiveTab(tab)}
              onPlanEvent={() => {
                setActiveTab('events');
                setPlanEventTrigger(true);
              }}
            />
          )}

          {activeTab === 'members' && (
            <MembersView
              members={members}
              onAddMember={(m) => {
                const newId = m.email.toLowerCase().replace(/[^a-z0-9]/g, '_');
                setMembers((prev) => [{ id: newId, ...m }, ...prev]);
                void upsertMemberByEmailSafe(m.email, m as unknown as Record<string, unknown>);
              }}
              onUpdateStatus={(id, status: MemberStatus) => {
                const target = members.find((m) => m.id === id);
                setMembers((prev) =>
                  prev.map((m) => (m.id === id ? { ...m, status } : m))
                );
                if (target?.email) {
                  void upsertMemberByEmailSafe(target.email, {
                    name: target.name,
                    email: target.email,
                    phone: target.phone,
                    company: target.company,
                    role: target.role,
                    source: target.source,
                    status,
                  });
                } else {
                  void updateDocumentSafe('members', id, { status });
                }
              }}
              onDeleteMember={(id) => {
                setMembers((prev) => prev.filter((m) => m.id !== id));
                void deleteDocumentSafe('members', id);
              }}
            />
          )}

          {activeTab === 'events' && (
            <EventsView
              events={events}
              attendees={attendees}
              openPlannerTrigger={planEventTrigger}
              onConsumePlannerTrigger={() => setPlanEventTrigger(false)}
              onCreateEvent={(evt) => {
                const tempId = `evt-${Date.now()}`;
                setEvents((prev) => [{ id: tempId, ...evt }, ...prev]);
                void addDocumentSafe('events', evt as unknown as Record<string, unknown>).then(
                  (remoteId) => {
                    if (remoteId) {
                      setEvents((prev) =>
                        prev.map((e) => (e.id === tempId ? { ...e, id: remoteId } : e))
                      );
                    }
                  }
                );
              }}
              onUpdateEvent={(id, updates) => {
                setEvents((prev) =>
                  prev.map((e) => (e.id === id ? { ...e, ...updates } : e))
                );
                void updateDocumentSafe('events', id, updates as Record<string, unknown>);
              }}
              onDeleteEvent={(id) => {
                setEvents((prev) => prev.filter((e) => e.id !== id));
                void deleteDocumentSafe('events', id);
              }}
              onToggleCheckIn={(attId) => {
                const target = attendees.find((a) => a.id === attId);
                const nextChecked = target ? !target.checkedIn : true;
                setAttendees((prev) =>
                  prev.map((a) =>
                    a.id === attId ? { ...a, checkedIn: nextChecked } : a
                  )
                );
                if (attId.startsWith('fb-')) {
                  void updateDocumentSafe('event_registrations', attId.slice(3), {
                    checkedIn: nextChecked,
                  });
                }
              }}
            />
          )}

          {activeTab === 'inquiries' && (
            <InquiriesView
              inquiries={inquiries}
              onUpdateStatus={(id, status) => {
                setInquiries((prev) =>
                  prev.map((i) => (i.id === id ? { ...i, status } : i))
                );
                persistInquiryStatus(id, status);
              }}
              onConvertToMember={(inq) => {
                const newMember = {
                  name: inq.name,
                  email: inq.email,
                  phone: '+91 98480 00000',
                  company: inq.companyOrTarget,
                  role: 'Founder',
                  source: 'Direct Website' as const,
                  status: 'Active' as const,
                  joinedDate: new Date().toISOString().slice(0, 10),
                  eventsAttended: 0,
                  notes: `Converted from ${inq.type}: ${inq.detail}`,
                };
                const newId = inq.email.toLowerCase().replace(/[^a-z0-9]/g, '_');
                setMembers((prev) => [{ id: newId, ...newMember }, ...prev]);
                void upsertMemberByEmailSafe(inq.email, newMember);
                setInquiries((prev) =>
                  prev.map((i) => (i.id === inq.id ? { ...i, status: 'Archived' } : i))
                );
                persistInquiryStatus(inq.id, 'Archived');
                setActiveTab('members');
              }}
            />
          )}

          {activeTab === 'businesses' && (
            <BusinessesView
              businesses={businesses}
              onToggleFeatured={(id) => {
                const target = businesses.find((b) => b.id === id);
                const nextFeatured = target ? !target.featured : true;
                setBusinesses((prev) =>
                  prev.map((b) =>
                    b.id === id ? { ...b, featured: nextFeatured } : b
                  )
                );
                void updateDocumentSafe('businesses', id, { featured: nextFeatured });
              }}
              onAddBusiness={(biz) => {
                const tempId = `brand-${Date.now()}`;
                const payload = { inquiriesCount: 0, ...biz };
                setBusinesses((prev) => [{ id: tempId, ...payload }, ...prev]);
                void addDocumentSafe('businesses', payload as unknown as Record<string, unknown>).then(
                  (remoteId) => {
                    if (remoteId) {
                      setBusinesses((prev) =>
                        prev.map((b) => (b.id === tempId ? { ...b, id: remoteId } : b))
                      );
                    }
                  }
                );
              }}
            />
          )}
          </Suspense>
        </main>

        {/* Mobile Bottom Tab Bar */}
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-gray-200/90 px-2 pt-1.5 pb-[max(0.45rem,env(safe-area-inset-bottom))] flex items-center justify-around shadow-[0_-4px_20px_rgba(17,24,39,0.06)]"
        >
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileNavOpen(false);
                }}
                className={`relative flex flex-col items-center justify-center gap-0.5 px-2.5 py-1.5 rounded-2xl min-w-[60px] transition-colors cursor-pointer ${
                  active ? 'text-[#141518]' : 'text-[#6B7280]'
                }`}
              >
                <span
                  className={`p-1.5 rounded-xl transition-colors ${
                    active ? 'bg-[#141518] text-white' : 'bg-transparent'
                  }`}
                >
                  {item.icon}
                </span>
                <span className={`text-[10.5px] leading-tight ${active ? 'font-bold' : 'font-medium'}`}>
                  {item.shortLabel}
                </span>
                {item.id === 'inquiries' && item.badge !== undefined && (
                  <span className="absolute top-1 right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-600 text-white text-[9.5px] font-bold flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};

export default App;
