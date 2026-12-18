export type AcquisitionSource =
  | 'Instagram Reels'
  | 'Founder Referral'
  | 'Direct Website'
  | 'Campus Outreach'
  | 'Chapter Meetup';

export type MemberStatus = 'Visitor' | 'Pending' | 'Active' | 'Mentor';

export interface MemberRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  role: string;
  source: AcquisitionSource;
  status: MemberStatus;
  joinedDate: string;
  eventsAttended: number;
  notes: string;
}

export type EventStatus = 'Published' | 'Draft' | 'Completed' | 'Cancelled';

export interface AdminEvent {
  id: string;
  title: string;
  category: string;
  date: string;
  time: string;
  venue: string;
  capacity: number;
  speaker: string;
  status: EventStatus;
  description: string;
  agenda: string[];
}

export interface EventAttendee {
  id: string;
  eventId: string;
  eventTitle: string;
  name: string;
  email: string;
  phone: string;
  source: AcquisitionSource;
  checkedIn: boolean;
  registeredAt: string;
}

export type InquiryStatus = 'New' | 'Contacted' | 'Scheduled' | 'Archived';

export interface InquiryRecord {
  id: string;
  type: 'Membership' | 'Call Booking' | 'Business Card' | 'Newsletter';
  name: string;
  email: string;
  companyOrTarget: string;
  detail: string;
  status: InquiryStatus;
  date: string;
}

export interface AdminBusiness {
  id: string;
  name: string;
  category: string;
  founder: string;
  phone: string;
  email: string;
  logo: string;
  featured: boolean;
  inquiriesCount: number;
}

export const INITIAL_MEMBERS: MemberRecord[] = [
  {
    id: 'mem-1',
    name: 'Narasimha Reddy',
    email: 'narasimha@raambow.in',
    phone: '+91 98480 11001',
    company: 'Raambow',
    role: 'Managing Partner',
    source: 'Founder Referral',
    status: 'Mentor',
    joinedDate: '2026-09-14',
    eventsAttended: 7,
    notes: 'Hosts monthly growth strategy roundtables for Eluru startups.',
  },
  {
    id: 'mem-2',
    name: 'Sujith Reddy Gopu',
    email: 'sujith@fluentpro.in',
    phone: '+91 98480 22991',
    company: 'Fluent Pro',
    role: 'Founder & CEO',
    source: 'Chapter Meetup',
    status: 'Active',
    joinedDate: '2026-10-02',
    eventsAttended: 5,
    notes: 'Built EdTech AI MVP during EEC Cohort 1.0 sprint.',
  },
  {
    id: 'mem-3',
    name: 'Ananya Kapoor',
    email: 'ananya@armafoods.in',
    phone: '+91 98480 22002',
    company: 'Arma. Flavour of Nature',
    role: 'Founder & Director',
    source: 'Instagram Reels',
    status: 'Active',
    joinedDate: '2026-10-19',
    eventsAttended: 4,
    notes: 'Joined via EEC Instagram Reel; leading organic agri-commerce.',
  },
  {
    id: 'mem-4',
    name: 'Karthik Varma',
    email: 'karthik@thbrandmakers.in',
    phone: '+91 98480 33003',
    company: 'TH Brand Makers',
    role: 'Brand Strategist',
    source: 'Direct Website',
    status: 'Active',
    joinedDate: '2026-11-04',
    eventsAttended: 3,
    notes: 'Supports member startups with branding and packaging.',
  },
  {
    id: 'mem-5',
    name: 'Praveen Kumar',
    email: 'praveen@solar6energy.in',
    phone: '+91 98480 44004',
    company: 'Solar 6™',
    role: 'CleanTech Lead',
    source: 'Founder Referral',
    status: 'Active',
    joinedDate: '2026-11-18',
    eventsAttended: 2,
    notes: 'Expanding commercial rooftop solar across West Godavari.',
  },
  {
    id: 'mem-6',
    name: 'Harsha Vardhan',
    email: 'harsha.student@sirCRreddy.edu.in',
    phone: '+91 94401 88112',
    company: 'CampusLaunch',
    role: 'Student Innovator',
    source: 'Campus Outreach',
    status: 'Pending',
    joinedDate: '2026-12-08',
    eventsAttended: 1,
    notes: 'Applied for upcoming Student Innovators & AI Builder Sprint.',
  },
  {
    id: 'mem-7',
    name: 'Deepika Rao',
    email: 'deepika@powerhouseeluru.in',
    phone: '+91 98480 55005',
    company: 'Power House',
    role: 'Director',
    source: 'Instagram Reels',
    status: 'Active',
    joinedDate: '2026-12-11',
    eventsAttended: 2,
    notes: 'Interested in hosting next EEC networking mixer.',
  },
];

export const INITIAL_EVENTS: AdminEvent[] = [
  {
    id: 'evt-networking-mixer',
    title: 'Eluru Founders Networking Mixer',
    category: 'Business Networking',
    date: '2026-12-19',
    time: '5:30 PM – 8:00 PM IST',
    venue: 'EEC Chapter Hub, Eluru',
    capacity: 40,
    speaker: 'Narasimha Reddy & EEC Panel',
    status: 'Published',
    description:
      'Connect face-to-face with local entrepreneurs, business leaders, and innovators for structured networking and collaboration.',
    agenda: [
      '5:30 PM — Welcome Coffee & Open Networking',
      '6:15 PM — Founder Roundtable: Scaling Local Businesses',
      '7:15 PM — 1-on-1 Partner Speed Matching',
    ],
  },
  {
    id: 'evt-pitch-night',
    title: 'EEC Pitch Night & Idea Clinic',
    category: 'Entrepreneurial Development',
    date: '2026-12-26',
    time: '4:00 PM – 7:00 PM IST',
    venue: 'Innovation Hall, Eluru',
    capacity: 30,
    speaker: 'Sujith Reddy Gopu & Mentors',
    status: 'Published',
    description:
      'Present your startup idea or business plan to experienced founders, get actionable feedback, and explore partnerships.',
    agenda: [
      '4:00 PM — Check-In & Deck Setup',
      '4:30 PM — 5 Live Startup Pitches (7 mins each)',
      '6:00 PM — Mentor Critique & Grant Readiness',
    ],
  },
  {
    id: 'evt-student-workshop',
    title: 'Student Innovators & AI Builder Sprint',
    category: 'Student Empowerment',
    date: '2027-01-03',
    time: '10:30 AM – 2:00 PM IST',
    venue: 'West Godavari Tech Center, Eluru',
    capacity: 50,
    speaker: 'Karthik Varma & Tech Leads',
    status: 'Published',
    description:
      'Hands-on workshop empowering students and aspiring founders to turn practical ideas into real-world ventures.',
    agenda: [
      '10:30 AM — Problem Discovery & Rapid Prototyping',
      '12:00 PM — Building with AI & No-Code Tools',
      '1:15 PM — Demo Showcase & Internship Connects',
    ],
  },
];

export const INITIAL_ATTENDEES: EventAttendee[] = [
  {
    id: 'att-1',
    eventId: 'evt-networking-mixer',
    eventTitle: 'Eluru Founders Networking Mixer',
    name: 'Ananya Kapoor',
    email: 'ananya@armafoods.in',
    phone: '+91 98480 22002',
    source: 'Instagram Reels',
    checkedIn: true,
    registeredAt: '2026-12-12',
  },
  {
    id: 'att-2',
    eventId: 'evt-networking-mixer',
    eventTitle: 'Eluru Founders Networking Mixer',
    name: 'Praveen Kumar',
    email: 'praveen@solar6energy.in',
    phone: '+91 98480 44004',
    source: 'Founder Referral',
    checkedIn: false,
    registeredAt: '2026-12-13',
  },
  {
    id: 'att-3',
    eventId: 'evt-pitch-night',
    eventTitle: 'EEC Pitch Night & Idea Clinic',
    name: 'Karthik Varma',
    email: 'karthik@thbrandmakers.in',
    phone: '+91 98480 33003',
    source: 'Direct Website',
    checkedIn: false,
    registeredAt: '2026-12-14',
  },
  {
    id: 'att-4',
    eventId: 'evt-student-workshop',
    eventTitle: 'Student Innovators & AI Builder Sprint',
    name: 'Harsha Vardhan',
    email: 'harsha.student@sirCRreddy.edu.in',
    phone: '+91 94401 88112',
    source: 'Campus Outreach',
    checkedIn: false,
    registeredAt: '2026-12-15',
  },
];

export const INITIAL_INQUIRIES: InquiryRecord[] = [
  {
    id: 'inq-1',
    type: 'Membership',
    name: 'Raghavendra Rao',
    email: 'raghav@godavariagro.in',
    companyOrTarget: 'Godavari Agro Exports',
    detail: 'Early Revenue — Looking to connect with B2B packaging and solar partners in Eluru.',
    status: 'New',
    date: '2026-12-16',
  },
  {
    id: 'inq-2',
    type: 'Call Booking',
    name: 'Meghana Devi',
    email: 'meghana@elurucrafts.co',
    companyOrTarget: 'Saturday · 11:00 AM IST',
    detail: 'Wants to showcase handmade craft brand at the next EEC Networking Mixer.',
    status: 'Scheduled',
    date: '2026-12-15',
  },
  {
    id: 'inq-3',
    type: 'Business Card',
    name: 'Vikram Sai',
    email: 'vikram@coastalretail.in',
    companyOrTarget: 'TH Brand Makers',
    detail: 'Interested in complete brand identity & packaging redesign for 4 new SKUs.',
    status: 'Contacted',
    date: '2026-12-14',
  },
];

export const INITIAL_BUSINESSES: AdminBusiness[] = [
  {
    id: 'brand-1',
    name: 'Raambow',
    category: 'Business & Advisory',
    founder: 'EEC Member Leadership',
    phone: '+91 98480 11001',
    email: 'hello@raambow.in',
    logo: '/brands/brand-1.png',
    featured: true,
    inquiriesCount: 12,
  },
  {
    id: 'brand-2',
    name: 'Arma. Flavour of Nature',
    category: 'Agri & Organic Food',
    founder: 'Arma Organics Team',
    phone: '+91 98480 22002',
    email: 'care@armafoods.in',
    logo: '/brands/brand-2.png',
    featured: true,
    inquiriesCount: 18,
  },
  {
    id: 'brand-3',
    name: 'TH Brand Makers',
    category: 'Branding & Marketing',
    founder: 'TH Creative Studio',
    phone: '+91 98480 33003',
    email: 'studio@thbrandmakers.in',
    logo: '/brands/brand-3.png',
    featured: true,
    inquiriesCount: 24,
  },
  {
    id: 'brand-4',
    name: 'Solar 6™',
    category: 'Clean Energy',
    founder: 'Solar 6 Engineering',
    phone: '+91 98480 44004',
    email: 'info@solar6energy.in',
    logo: '/brands/brand-4.png',
    featured: true,
    inquiriesCount: 9,
  },
  {
    id: 'brand-5',
    name: 'Power House',
    category: 'Infrastructure & Lifestyle',
    founder: 'Power House Group',
    phone: '+91 98480 55005',
    email: 'connect@powerhouseeluru.in',
    logo: '/brands/brand-5.png',
    featured: true,
    inquiriesCount: 15,
  },
];
