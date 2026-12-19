import React, { useState } from 'react';
import { Star, Plus, X, Mail, Phone } from 'lucide-react';
import { AdminBusiness } from '../data/adminData';

interface BusinessesViewProps {
  businesses: AdminBusiness[];
  onToggleFeatured: (id: string) => void;
  onAddBusiness: (biz: Omit<AdminBusiness, 'id' | 'inquiriesCount'>) => void;
}

export const BusinessesView: React.FC<BusinessesViewProps> = ({
  businesses,
  onToggleFeatured,
  onAddBusiness,
}) => {
  const [addOpen, setAddOpen] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Business & Advisory');
  const [founder, setFounder] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    onAddBusiness({
      name: name.trim(),
      category,
      founder: founder.trim() || 'EEC Member',
      phone: phone.trim() || '+91 98480 00000',
      email: email.trim(),
      logo: '/eec-logo.png',
      featured: true,
    });
    setName('');
    setFounder('');
    setPhone('');
    setEmail('');
    setAddOpen(false);
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4">
        <div>
          <h2 className="text-[21px] sm:text-[24px] font-extrabold text-[#141518]">
            Member Business Directory
          </h2>
          <p className="text-[13px] sm:text-[13.5px] text-[#52525B]">
            Manage the digital business cards showcased on the EEC website.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-full bg-[#141518] hover:bg-[#1F2127] text-white px-5 py-2.5 text-[13.5px] font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Business Card</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
        {businesses.map((biz) => (
          <div key={biz.id} className="card-surface rounded-2xl sm:rounded-3xl p-5 sm:p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-3">
                <div className="w-14 h-14 rounded-2xl bg-[#FAFAFB] border border-gray-200 p-2 flex items-center justify-center shrink-0">
                  <img
                    src={biz.logo}
                    alt={biz.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-contain"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => onToggleFeatured(biz.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-semibold cursor-pointer border ${
                    biz.featured
                      ? 'bg-amber-50 text-amber-700 border-amber-200'
                      : 'bg-gray-100 text-gray-500 border-gray-200'
                  }`}
                >
                  <Star className={`w-3.5 h-3.5 ${biz.featured ? 'fill-amber-500 text-amber-500' : ''}`} />
                  <span>{biz.featured ? 'Featured' : 'Hidden'}</span>
                </button>
              </div>

              <h3 className="mt-4 text-[18px] font-extrabold text-[#141518]">
                {biz.name}
              </h3>
              <p className="text-[12.5px] font-semibold text-[#1D63ED]">
                {biz.category}
              </p>

              <div className="mt-4 pt-4 border-t border-gray-100 space-y-1.5 text-[13px] text-[#4B5563]">
                <div className="flex items-center gap-2 min-w-0">
                  <Phone className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                  <span className="truncate">{biz.phone}</span>
                </div>
                <div className="flex items-center gap-2 min-w-0">
                  <Mail className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                  <span className="truncate">{biz.email}</span>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-gray-100 flex items-center justify-between text-[12.5px]">
              <span className="text-[#6B7280]">Total Inquiries</span>
              <span className="font-extrabold text-[#141518]">{biz.inquiriesCount} leads</span>
            </div>
          </div>
        ))}
        {businesses.length === 0 && (
          <div className="md:col-span-2 xl:col-span-3 card-surface rounded-2xl sm:rounded-3xl p-10 text-center text-[13.5px] text-[#6B7280]">
            No member business cards yet. Click &ldquo;Add Business Card&rdquo; to add one.
          </div>
        )}
      </div>

      {addOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setAddOpen(false)}
        >
          <div
            className="relative w-full max-w-md max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white border border-gray-200 p-5 sm:p-7 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-[20px] font-extrabold text-[#141518]">
              Add Member Business
            </h3>
            <form onSubmit={handleCreate} className="mt-4 space-y-3.5">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Business Name *"
                className="w-full rounded-xl border border-gray-200 bg-[#FAFAFB] px-3.5 py-2 text-[13.5px] focus:border-[#1D63ED] focus:outline-none"
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-[#FAFAFB] px-3.5 py-2 text-[13.5px] focus:border-[#1D63ED] focus:outline-none"
              >
                <option>Business &amp; Advisory</option>
                <option>Agri &amp; Organic Food</option>
                <option>Branding &amp; Marketing</option>
                <option>Clean Energy</option>
                <option>Infrastructure &amp; Lifestyle</option>
              </select>
              <input
                type="text"
                value={founder}
                onChange={(e) => setFounder(e.target.value)}
                placeholder="Founder / Contact Person"
                className="w-full rounded-xl border border-gray-200 bg-[#FAFAFB] px-3.5 py-2 text-[13.5px] focus:border-[#1D63ED] focus:outline-none"
              />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone Number"
                className="w-full rounded-xl border border-gray-200 bg-[#FAFAFB] px-3.5 py-2 text-[13.5px] focus:border-[#1D63ED] focus:outline-none"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Business Email *"
                className="w-full rounded-xl border border-gray-200 bg-[#FAFAFB] px-3.5 py-2 text-[13.5px] focus:border-[#1D63ED] focus:outline-none"
              />
              <button
                type="submit"
                className="w-full rounded-full bg-[#141518] hover:bg-[#1F2127] text-white py-2.5 text-[14px] font-semibold cursor-pointer"
              >
                Save Business Card
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
