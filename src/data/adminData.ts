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
