import React, { useState, useMemo } from 'react';
import { InquiryRecord, InquiryStatus } from '../data/adminData';
import { UserPlus } from 'lucide-react';

interface InquiriesViewProps {
  inquiries: InquiryRecord[];
  onUpdateStatus: (id: string, status: InquiryStatus) => void;
  onConvertToMember: (inq: InquiryRecord) => void;
}

const TYPES: ('All' | InquiryRecord['type'])[] = [
  'All',
  'Membership',
  'Call Booking',
  'Business Card',
  'Newsletter',
];

export const InquiriesView: React.FC<InquiriesViewProps> = ({
  inquiries,
  onUpdateStatus,
  onConvertToMember,
}) => {
  const [typeFilter, setTypeFilter] = useState<'All' | InquiryRecord['type']>('All');

  const filtered = useMemo(
    () => (typeFilter === 'All' ? inquiries : inquiries.filter((i) => i.type === typeFilter)),
    [inquiries, typeFilter]
  );

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3.5 sm:gap-4">
        <div>
          <h2 className="text-[21px] sm:text-[24px] font-extrabold text-[#141518]">
            Inquiries &amp; Call Bookings
          </h2>
          <p className="text-[13px] sm:text-[13.5px] text-[#52525B]">
            Review membership requests, 30-min intro call bookings, and business card leads from the live website.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-full bg-white border border-gray-200 p-1 overflow-x-auto no-scrollbar max-w-full">
          {TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                typeFilter === t
                  ? 'bg-[#141518] text-white'
                  : 'text-[#52525B] hover:text-[#111827]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:gap-4">
        {filtered.map((inq) => (
          <div
            key={inq.id}
            className="card-surface rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3.5 sm:gap-4"
          >
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-50 text-[#1D63ED]">
                  {inq.type}
                </span>
                <span className="text-[12px] text-[#6B7280]">{inq.date}</span>
                <span className="text-[12px] font-semibold text-[#374151] break-words">
                  · {inq.companyOrTarget}
                </span>
              </div>
              <h3 className="text-[16px] sm:text-[17px] font-bold text-[#141518] break-words">
                {inq.name}{' '}
                <span className="text-[12.5px] sm:text-[13px] font-medium text-[#6B7280] break-all">
                  ({inq.email})
                </span>
              </h3>
              <p className="text-[13px] sm:text-[13.5px] text-[#4B5563] break-words">{inq.detail}</p>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-gray-100">
              <select
                value={inq.status}
                onChange={(e) => onUpdateStatus(inq.id, e.target.value as InquiryStatus)}
                aria-label={`Status for ${inq.name}`}
                className={`rounded-full px-3.5 py-1.5 text-[12px] font-bold border cursor-pointer focus:outline-none ${
                  inq.status === 'New'
                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                    : inq.status === 'Scheduled'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-gray-100 text-gray-700 border-gray-200'
                }`}
              >
                <option value="New">New</option>
                <option value="Contacted">Contacted</option>
                <option value="Scheduled">Scheduled</option>
                <option value="Archived">Archived</option>
              </select>

              <button
                type="button"
                onClick={() => onConvertToMember(inq)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#141518] hover:bg-[#1F2127] text-white px-4 py-1.5 text-[12px] font-semibold cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Add to Members</span>
              </button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="card-surface rounded-2xl p-10 text-center text-[#6B7280]">
            No inquiries in this category.
          </div>
        )}
      </div>
    </div>
  );
};
