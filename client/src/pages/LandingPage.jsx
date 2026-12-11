import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  Users,
  Receipt,
  CreditCard,
  Shield,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Wifi,
  Zap,
  Droplets,
  Lock,
  Wind,
  Sliders,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Phone,
  Mail,
  MapPin,
  ExternalLink,
  HelpCircle,
  Star,
  Flame,
  Coffee,
  BedDouble,
  UserCheck,
  Sun
} from 'lucide-react';

export default function LandingPage() {
  const navigate = useNavigate();

  // Interactive Split Calculator state
  const [roomBill, setRoomBill] = useState(3000);
  const [stayDays, setStayDays] = useState(15);
  const roommateDays = 30; // roommate stayed full month
  const totalStayDays = stayDays + roommateDays;
  const calculatedShare = Math.round((roomBill * stayDays) / totalStayDays);
  const unfairFlatShare = Math.round(roomBill / 2);
  const monthlySavings = unfairFlatShare - calculatedShare;

  // Room filter state
  const [roomFilter, setRoomFilter] = useState('all');

  // FAQ state
  const [openFaq, setOpenFaq] = useState(0);

  // Interactive Room Explorer Zone state
  const [activeZone, setActiveZone] = useState('bedroom');

  const roomZones = {
    bedroom: {
      name: 'Double Executive Bedroom',
      tag: 'Rest & Comfort',
      icon: BedDouble,
      desc: 'Dual 8-inch orthopedic spring mattresses, high-grade cotton linen, individual warm reading sconces, and dual 3-door wardrobes with digital safe.',
      metric: 'Acoustic Soundproofing · Zero Disturbance',
      highlight: '🛏️ Dual Premium Bedding Setup'
    },
    desk: {
      name: 'Dedicated Tech Workstation',
      tag: 'WFH & High Productivity',
      icon: Zap,
      desc: 'Solid-oak study desk, high-back ergonomic mesh chair, direct CAT-6 gigabit LAN port, power surge strip, and glare-free warm LED lighting.',
      metric: '300 Mbps Fiber Mesh + Gigabit LAN',
      highlight: '💻 Engineered for Remote Engineers'
    },
    balcony: {
      name: 'Private Sunrise Balcony',
      tag: 'Fresh Air & Greenery',
      icon: Sun,
      desc: 'East-facing private sit-out overlooking lush Koramangala trees, natural morning sunlight, garden planter boxes, and dedicated clothes-drying rack.',
      metric: 'Natural Morning Sun · Garden Breeze',
      highlight: '🌿 Private East-Facing Sit-Out'
    },
    bath: {
      name: 'Attached Jaguar Bathroom',
      tag: 'Hygiene & Daily Sanitation',
      icon: Droplets,
      desc: 'En-suite private washroom with 25L instant solar-electric geyser, premium Jaguar chrome fixtures, rain shower, and anti-skid ceramic tiling.',
      metric: '24/7 Hot Water · Daily Sanitization',
      highlight: '🚿 Instant 25L Hot Water Geyser'
    }
  };

  const roomsData = [
    {
      number: '101',
      title: 'Deluxe AC Suite · Double Sharing',
      floor: 'Floor 1',
      rent: 6000,
      type: 'ac',
      tag: 'Most Popular',
      status: '1 Bed Available',
      statusColor: 'emerald',
      amenities: ['1.5 Ton Inverter AC', 'Private Balcony', 'Attached Bath', 'Geyser', 'Individual Wardrobes', 'Study Desks', 'Wi-Fi 300 Mbps'],
      desc: 'Spacious east-facing room with attached washroom, private balcony, and dual ergonomic study setups.'
    },
    {
      number: '102',
      title: 'Standard Garden View · Double Sharing',
      floor: 'Floor 1',
      rent: 5500,
      type: 'non-ac',
      tag: 'Best Value',
      status: '1 Bed Available',
      statusColor: 'emerald',
      amenities: ['Large Garden Windows', 'Attached Geyser', 'Study Tables', 'Dual Wardrobes', 'BLDC Fans', 'Wi-Fi 300 Mbps'],
      desc: 'Well-ventilated natural air room with expansive window views, individual study lamps, and ample storage.'
    },
    {
      number: '201',
      title: 'Executive Balcony Suite · Double Sharing',
      floor: 'Floor 2',
      rent: 7000,
      type: 'ac',
      tag: 'Premium Luxury',
      status: 'Waitlist Open',
      statusColor: 'amber',
      amenities: ['Inverter Split AC', 'Private Balcony', 'Mini Refrigerator', 'Luxury Bath', 'Wardrobes', 'Wi-Fi 300 Mbps'],
      desc: 'Our highest tier co-living suite featuring private refrigerator, designer tiles, and private scenic balcony.'
    },
    {
      number: '202',
      title: 'Tech Workstation AC · Double Sharing',
      floor: 'Floor 2',
      rent: 6500,
      type: 'ac',
      tag: 'WFH Ideal',
      status: '2 Beds Ready',
      statusColor: 'emerald',
      amenities: ['Split AC', 'Dual High-Back Chairs', 'Dedicated LAN Ports', 'Attached Bathroom', 'Geyser', 'Wi-Fi 300 Mbps'],
      desc: 'Engineered for remote software engineers and tech professionals with high-comfort chairs and direct LAN ports.'
    },
    {
      number: '301',
      title: 'Terrace Access Budget · Double Sharing',
      floor: 'Floor 3',
      rent: 5000,
      type: 'budget',
      tag: 'Budget Friendly',
      status: '1 Bed Available',
      statusColor: 'emerald',
      amenities: ['Direct Terrace Access', 'High Natural Cross-Ventilation', 'Study Tables', 'Geyser', 'Wi-Fi 300 Mbps'],
      desc: 'Bright top-floor room with panoramic open terrace access, cool breeze, and unbeatable community vibe.'
    }
  ];

  const filteredRooms = roomFilter === 'all'
    ? roomsData
    : roomsData.filter(r => r.type === roomFilter);

  const faqs = [
    {
      q: 'How does the stay-days electricity split work?',
      a: 'Unlike traditional PGs that divide the monthly room electricity bill 50/50 regardless of presence, Habitat tracks your exact stay days. If you go on home vacation for 15 days, you only pay for the 15 days you stayed. The room total matches 100% of the actual electricity bill proportionally.'
    },
    {
      q: 'What is the security deposit and refund policy?',
      a: 'We keep a low, transparent security deposit of exactly 1 month base rent. The deposit is 100% refundable with a simple 30-day move-out notice submitted directly on your tenant portal.'
    },
    {
      q: 'What happens if I join in the middle of the month?',
      a: 'Per Habitat Rule 3, your rent is prorated to the exact number of days remaining in the month (e.g. joined on 20th in a 30-day month = you pay only 11 days). You pay ₹0 electricity for the previous billing cycle.'
    },
    {
      q: 'What amenities are included in the base rent?',
      a: 'Base rent includes your fully furnished room, 300 Mbps unlimited Wi-Fi, 24/7 power backup, daily professional housekeeping, RO drinking water, hot water geysers, refrigerator access, and 24/7 security.'
    },
    {
      q: 'How do I pay my rent and electricity bill?',
      a: 'Every month your bill is generated on your portal. You can scan the PG Owner’s instant UPI QR code, copy the UPI ID, or hand over cash at the reception. You simply upload your UTR number or cash note for instant digital verification.'
    }
  ];

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-slate-900 font-sans selection:bg-brand-500 selection:text-white">
      
      {/* Top Banner */}
      <div className="bg-slate-950 text-white text-[11px] sm:text-xs font-medium py-2.5 px-4 text-center border-b border-slate-800 flex items-center justify-center space-x-2">
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand-500/20 text-brand-300 border border-brand-500/30">
          Simran PG · Koramangala
        </span>
        <span className="text-slate-300">
          🟢 3 Beds Ready for Immediate Move-in · Zero Hidden Charges & Automated Electricity Splitting
        </span>
        <button
          onClick={() => navigate('/login?tab=tenant&mode=register')}
          className="hidden md:inline-flex items-center font-bold text-brand-400 hover:text-brand-300 underline ml-2"
        >
          Apply Online →
        </button>
      </div>

      {/* Floating Modern Header */}
      <header className="sticky top-0 z-50 bg-[#FDFBF7]/90 backdrop-blur-md border-b border-stone-200/80 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-18 py-3">
            
            {/* Architectural Logo */}
            <div className="flex items-center space-x-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-brand-700 via-brand-600 to-slate-900 flex items-center justify-center text-white shadow-lg shadow-brand-900/15 ring-1 ring-brand-500/20">
                <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M3 9.5L12 3L21 9.5V20C21 20.5523 20.5523 21 20 21H15V14C15 13.4477 14.5523 13 14 13H10C9.44772 13 9 13.4477 9 14V21H4C3.44772 21 3 20.5523 3 20V9.5Z" fill="currentColor" fillOpacity="0.85" />
                  <circle cx="12" cy="9.5" r="2" fill="#5eead4" />
                </svg>
              </div>
              <div>
                <div className="flex items-center space-x-1.5">
                  <span className="text-2xl font-black tracking-tight text-slate-950">
                    Habi<span className="text-brand-600">tat</span>
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-500"></span>
                </div>
                <p className="text-[10px] font-semibold text-stone-500 uppercase tracking-wider -mt-0.5">
                  Simran PG & Luxury Co-Living
                </p>
              </div>
            </div>

            {/* Navigation links */}
            <nav className="hidden lg:flex items-center space-x-7 text-xs font-semibold text-stone-600">
              <a href="#rooms" className="hover:text-slate-950 transition">Rooms & Pricing</a>
              <a href="#facilities" className="hover:text-slate-950 transition">Facilities</a>
              <a href="#calculator" className="hover:text-slate-950 transition">Split Simulator</a>
              <a href="#rules" className="hover:text-slate-950 transition">Billing Rules</a>
              <a href="#reviews" className="hover:text-slate-950 transition">Resident Stories</a>
              <a href="#faq" className="hover:text-slate-950 transition">FAQ</a>
            </nav>

            {/* Action Buttons */}
            <div className="flex items-center space-x-2.5">
              <button
                onClick={() => navigate('/login?tab=tenant')}
                className="px-3.5 py-2 text-xs font-bold text-slate-700 hover:text-slate-950 hover:bg-stone-100 rounded-xl transition"
              >
                Resident Login
              </button>

              <button
                onClick={() => navigate('/login?tab=tenant&mode=register')}
                className="px-4 py-2 text-xs font-bold text-white bg-slate-950 hover:bg-slate-800 rounded-xl shadow-md transition flex items-center space-x-1.5"
              >
                <span>Apply / Register</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-12 pb-20 overflow-hidden">
        {/* Subtle decorative grid background */}
        <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:24px_24px] opacity-40 pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6 text-left">
              <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>Zero Utility Disputes · Automated Stay-Days Splitting</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-950 tracking-tight leading-[1.08]">
                Co-Living Designed for Fairness,{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-700 via-brand-600 to-emerald-600">
                  Transparency & Comfort.
                </span>
              </h1>

              <p className="text-sm sm:text-base text-stone-600 max-w-xl leading-relaxed">
                Welcome to <strong className="text-slate-900 font-bold">Simran PG by Habitat</strong>. Premium double-sharing rooms featuring split AC, private balconies, 300 Mbps mesh Wi-Fi, and the revolutionary <strong className="text-slate-900 font-bold">fair electricity formula</strong> where you never pay for vacation days you spent away.
              </p>

              {/* Action Bar */}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <a
                  href="#rooms"
                  className="px-5 py-3 rounded-2xl bg-brand-700 hover:bg-brand-800 text-white font-bold text-xs sm:text-sm shadow-xl shadow-brand-900/15 transition flex items-center space-x-2"
                >
                  <span>Explore Rooms & Pricing</span>
                  <ArrowRight className="w-4 h-4" />
                </a>

                <a
                  href="#calculator"
                  className="px-5 py-3 rounded-2xl bg-white hover:bg-stone-50 border border-stone-300 text-slate-800 font-bold text-xs sm:text-sm transition flex items-center space-x-2 shadow-sm"
                >
                  <Sliders className="w-4 h-4 text-brand-600" />
                  <span>Try Split Simulator</span>
                </a>

                <button
                  onClick={() => navigate('/login?tab=tenant')}
                  className="px-5 py-3 rounded-2xl bg-stone-100 hover:bg-stone-200 text-slate-900 font-bold text-xs sm:text-sm transition flex items-center space-x-1.5"
                >
                  <UserCheck className="w-4 h-4 text-emerald-600" />
                  <span>Resident Sign In</span>
                </button>
              </div>

              {/* Trust Badges */}
              <div className="pt-6 border-t border-stone-200/80 grid grid-cols-3 gap-4 text-left">
                <div>
                  <p className="text-xl sm:text-2xl font-black text-slate-950">₹0</p>
                  <p className="text-[11px] text-stone-500 font-medium">Vacation Overcharge Guarantee</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-black text-slate-950">300 Mbps</p>
                  <p className="text-[11px] text-stone-500 font-medium">Dual-Band Mesh Wi-Fi</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-black text-slate-950">100%</p>
                  <p className="text-[11px] text-stone-500 font-medium">Digital UPI & Cash Proofs</p>
                </div>
              </div>
            </div>

            {/* Right Interactive Virtual Suite Experience Hub */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-3xl bg-slate-950 text-white p-6 sm:p-7 shadow-2xl border border-slate-800 space-y-5">
                
                {/* Header card with room name and price */}
                <div className="flex justify-between items-start pb-4 border-b border-slate-800">
                  <div className="text-left">
                    <div className="flex items-center space-x-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                      <p className="text-xs font-black text-white tracking-wide uppercase">Suite Spotlight · Room 101</p>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5 font-medium">Deluxe Double AC Suite · Floor 1 (East Garden View)</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-black text-emerald-300">₹6,000</p>
                    <p className="text-[10px] text-slate-400">/ mo per bed</p>
                  </div>
                </div>

                {/* Interactive Zone Navigator Tabs */}
                <div className="grid grid-cols-4 gap-1 bg-slate-900/90 p-1 rounded-2xl border border-slate-800 text-[11px] font-bold">
                  {[
                    { id: 'bedroom', label: '🛏️ Suite' },
                    { id: 'desk', label: '💻 WFH' },
                    { id: 'balcony', label: '🌿 Balcony' },
                    { id: 'bath', label: '🚿 Jaguar' }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveZone(tab.id)}
                      className={`py-1.5 px-1 rounded-xl transition text-center ${
                        activeZone === tab.id
                          ? 'bg-brand-600 text-white shadow-md'
                          : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Dynamic Zone Showcase Box */}
                <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900/90 via-slate-900/70 to-slate-950 border border-slate-800/80 space-y-2.5 transition-all">
                  <div className="flex justify-between items-center text-xs">
                    <div className="flex items-center space-x-2">
                      {React.createElement(roomZones[activeZone].icon, { className: 'w-4 h-4 text-brand-400' })}
                      <p className="font-black text-white">{roomZones[activeZone].name}</p>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-500/20 text-brand-300 border border-brand-500/30">
                      {roomZones[activeZone].tag}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed text-left">
                    {roomZones[activeZone].desc}
                  </p>

                  <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
                    <span className="text-slate-400 font-medium">Highlight:</span>
                    <span className="font-bold text-emerald-400">{roomZones[activeZone].metric}</span>
                  </div>
                </div>

                {/* Live Suite Telemetry Grid */}
                <div className="grid grid-cols-2 gap-2 text-[11px] text-left">
                  <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center space-x-2">
                    <Wind className="w-3.5 h-3.5 text-brand-400 flex-shrink-0" />
                    <div>
                      <p className="font-bold text-white leading-none">23°C Inverter AC</p>
                      <p className="text-[9px] text-slate-400 mt-0.5">Individual Remote</p>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center space-x-2">
                    <Wifi className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                    <div>
                      <p className="font-bold text-white leading-none">318 Mbps Fiber</p>
                      <p className="text-[9px] text-slate-400 mt-0.5">Dual-Band Mesh</p>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center space-x-2">
                    <Zap className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                    <div>
                      <p className="font-bold text-white leading-none">Smart Sub-Meter</p>
                      <p className="text-[9px] text-slate-400 mt-0.5">Stay-Days Fair Split</p>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center space-x-2">
                    <Lock className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />
                    <div>
                      <p className="font-bold text-white leading-none">Biometric Access</p>
                      <p className="text-[9px] text-slate-400 mt-0.5">24/7 CCTV Monitored</p>
                    </div>
                  </div>
                </div>

                {/* Live Bed Status & Direct CTA */}
                <div className="pt-2 border-t border-slate-800 space-y-2.5">
                  <div className="flex justify-between items-center text-xs">
                    <div className="flex items-center space-x-2 text-[11px]">
                      <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                      <span className="text-slate-300 font-medium">Bed 1: <strong className="text-emerald-400 font-bold">Available Now</strong></span>
                    </div>
                    <span className="text-[11px] text-slate-400 font-medium">Bed 2: Occupied</span>
                  </div>

                  <button
                    onClick={() => navigate('/login?tab=tenant&mode=register&room=101')}
                    className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-brand-600 via-brand-500 to-emerald-600 hover:from-brand-500 hover:to-emerald-500 text-white text-xs font-bold transition flex items-center justify-center space-x-2 shadow-lg shadow-brand-900/30"
                  >
                    <span>Reserve Bed 1 in Room 101</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

              </div>

              {/* Verified Resident Social Proof Strip */}
              <div className="mt-3.5 bg-white p-3.5 rounded-2xl shadow-sm border border-stone-200/90 flex items-center justify-between text-left">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-500 font-bold text-sm">
                    ★
                  </div>
                  <div>
                    <p className="font-black text-xs text-slate-900">4.9 / 5 Resident Rating</p>
                    <p className="text-[10px] text-stone-500">Verified by 48+ Koramangala Tech Residents</p>
                  </div>
                </div>
                <span className="hidden sm:inline-flex items-center text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-200">
                  100% Deposit Refunded
                </span>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Facilities & Amenities Bento Grid */}
      <section id="facilities" className="py-20 bg-stone-100/70 border-y border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold text-brand-700 uppercase tracking-widest">Thoughtful Living</span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
              World-Class Co-Living Facilities Built for Modern Professionals
            </h2>
            <p className="text-xs sm:text-sm text-stone-600">
              Every detail at Simran PG has been designed around comfort, productivity, hygiene, and community.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Facility 1 */}
            <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-700 flex items-center justify-center">
                <Wind className="w-6 h-6" />
              </div>
              <h3 className="text-base font-black text-slate-900">Inverter Climate Control</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Energy-efficient 1.5 Ton split inverter ACs in premium rooms paired with silent BLDC aero fans for optimal climate control throughout the year.
              </p>
              <div className="pt-2 flex flex-wrap gap-1.5 text-[10px] font-bold text-slate-700">
                <span className="px-2 py-0.5 rounded-md bg-stone-100">Individual Remote</span>
                <span className="px-2 py-0.5 rounded-md bg-stone-100">Low Decibel</span>
              </div>
            </div>

            {/* Facility 2 */}
            <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <Wifi className="w-6 h-6" />
              </div>
              <h3 className="text-base font-black text-slate-900">300 Mbps Mesh Wi-Fi & LAN</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Dual-band enterprise fiber mesh routers on each floor with zero dead zones. Workstation rooms include direct high-speed gigabit Ethernet jacks.
              </p>
              <div className="pt-2 flex flex-wrap gap-1.5 text-[10px] font-bold text-slate-700">
                <span className="px-2 py-0.5 rounded-md bg-stone-100">Zero Lag WFH</span>
                <span className="px-2 py-0.5 rounded-md bg-stone-100">Auto Failover</span>
              </div>
            </div>

            {/* Facility 3 */}
            <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center">
                <Droplets className="w-6 h-6" />
              </div>
              <h3 className="text-base font-black text-slate-900">Multi-Stage RO & Solar Geysers</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                5-stage RO + UV mineral drinking water dispensing stations on all floors. Every room bathroom includes a 25L instant hot-water geyser.
              </p>
              <div className="pt-2 flex flex-wrap gap-1.5 text-[10px] font-bold text-slate-700">
                <span className="px-2 py-0.5 rounded-md bg-stone-100">TDS Monitored</span>
                <span className="px-2 py-0.5 rounded-md bg-stone-100">Instant Hot Water</span>
              </div>
            </div>

            {/* Facility 4 */}
            <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="text-base font-black text-slate-900">Biometric & 24/7 Surveillance</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Biometric fingerprint main entrance access with round-the-clock HD CCTV coverage in common corridors, entrance gate, and terrace areas.
              </p>
              <div className="pt-2 flex flex-wrap gap-1.5 text-[10px] font-bold text-slate-700">
                <span className="px-2 py-0.5 rounded-md bg-stone-100">Digital Entry Log</span>
                <span className="px-2 py-0.5 rounded-md bg-stone-100">Female Resident Safe</span>
              </div>
            </div>

            {/* Facility 5 */}
            <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
                <Coffee className="w-6 h-6" />
              </div>
              <h3 className="text-base font-black text-slate-900">Daily Housekeeping & Laundry</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Dedicated daily housekeeping staff for deep room cleaning, dusting, and bathroom sanitation. Access to automated front-load washing machines.
              </p>
              <div className="pt-2 flex flex-wrap gap-1.5 text-[10px] font-bold text-slate-700">
                <span className="px-2 py-0.5 rounded-md bg-stone-100">Daily Cleaning</span>
                <span className="px-2 py-0.5 rounded-md bg-stone-100">Dry Balconies</span>
              </div>
            </div>

            {/* Facility 6 */}
            <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-700 flex items-center justify-center">
                <Receipt className="w-6 h-6" />
              </div>
              <h3 className="text-base font-black text-slate-900">Digital Dispute Resolution Box</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Direct in-app ticket box to report billing discrepancies, room maintenance, or geyser servicing. The owner reviews and answers within 24 hours.
              </p>
              <div className="pt-2 flex flex-wrap gap-1.5 text-[10px] font-bold text-slate-700">
                <span className="px-2 py-0.5 rounded-md bg-stone-100">24h Turnaround</span>
                <span className="px-2 py-0.5 rounded-md bg-stone-100">Documented History</span>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Interactive Electricity Split Simulator Widget */}
      <section id="calculator" className="py-20 bg-slate-950 text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          
          <div className="max-w-3xl mx-auto text-center space-y-3 mb-12">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-brand-500/20 text-brand-300 border border-brand-500/30">
              Interactive Mathematical Proof
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight">
              See How Much You Save with Habitat's Stay-Days Split
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Drag the sliders below to simulate a real month where you went home on vacation or joined mid-month. See the exact difference compared to traditional unfair PGs!
            </p>
          </div>

          <div className="max-w-4xl mx-auto bg-slate-900/90 rounded-3xl p-6 sm:p-10 border border-slate-800 shadow-2xl grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            
            {/* Sliders Input */}
            <div className="md:col-span-7 space-y-6 text-left">
              
              {/* Slider 1: Total Room Electricity Bill */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <label className="font-bold text-slate-300">Total Room Electricity Bill (₹)</label>
                  <span className="font-black text-brand-400 text-sm">₹{roomBill.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min="1000"
                  max="6000"
                  step="100"
                  value={roomBill}
                  onChange={(e) => setRoomBill(Number(e.target.value))}
                  className="w-full accent-brand-500 bg-slate-800 h-2 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-medium">
                  <span>₹1,000</span>
                  <span>₹3,000 (Typical)</span>
                  <span>₹6,000</span>
                </div>
              </div>

              {/* Slider 2: Your Stay Days */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <label className="font-bold text-slate-300">Your Actual Stay Days in PG</label>
                  <span className="font-black text-emerald-400 text-sm">{stayDays} Days ({30 - stayDays} days away)</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="30"
                  step="1"
                  value={stayDays}
                  onChange={(e) => setStayDays(Number(e.target.value))}
                  className="w-full accent-emerald-500 bg-slate-800 h-2 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-medium">
                  <span>1 Day</span>
                  <span>15 Days (Vacation)</span>
                  <span>30 Days (Full)</span>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/60 text-xs text-slate-300 space-y-1">
                <p className="font-bold text-white flex items-center space-x-1.5">
                  <span className="text-brand-400">Formula:</span>
                  <span className="font-mono text-[11px] text-brand-300">Share = (Total Bill × Your Days) / Total Both Days</span>
                </p>
                <p className="text-[11px] text-slate-400">
                  (₹{roomBill} × {stayDays} days) / {totalStayDays} total days = <strong className="text-white">₹{calculatedShare}</strong>
                </p>
              </div>

            </div>

            {/* Comparison Output */}
            <div className="md:col-span-5 bg-slate-950 p-6 rounded-2xl border border-slate-800 text-center space-y-4">
              <div>
                <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Traditional Unfair PG</p>
                <p className="text-2xl font-black text-rose-400 line-through mt-0.5">₹{unfairFlatShare}</p>
                <p className="text-[10px] text-slate-500">Unfair flat 50/50 split even when away</p>
              </div>

              <div className="pt-3 border-t border-slate-800">
                <p className="text-[11px] text-emerald-400 font-bold uppercase tracking-wider">Habitat Transparent Bill</p>
                <p className="text-4xl font-black text-emerald-300 mt-1">₹{calculatedShare}</p>
                <p className="text-[11px] text-slate-300 font-medium mt-1">
                  You only pay for {stayDays} days!
                </p>
              </div>

              {monthlySavings > 0 && (
                <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs font-bold">
                  🎉 You Save ₹{monthlySavings} This Month!
                </div>
              )}

              <button
                onClick={() => navigate('/login?tab=tenant&mode=register')}
                className="w-full py-2.5 px-4 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs transition"
              >
                Join Simran PG Today
              </button>
            </div>

          </div>
        </div>
      </section>

      {/* Rooms & Pricing Showcase */}
      <section id="rooms" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 text-left">
              <span className="text-xs font-bold text-brand-700 uppercase tracking-widest">Available Accommodations</span>
              <h2 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
                Furnished Double-Sharing Rooms
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 max-w-xl">
                All rooms house exactly 2 roommates for maximum comfort, quiet study environments, and spacious personal wardrobes.
              </p>
            </div>

            {/* Filter buttons */}
            <div className="flex rounded-2xl bg-stone-200/80 p-1 self-start md:self-auto text-xs font-bold">
              {[
                { id: 'all', label: 'All Rooms' },
                { id: 'ac', label: 'AC Deluxe' },
                { id: 'non-ac', label: 'Natural Non-AC' },
                { id: 'budget', label: 'Budget' }
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setRoomFilter(f.id)}
                  className={`px-3.5 py-1.5 rounded-xl transition ${
                    roomFilter === f.id
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-stone-600 hover:text-slate-950'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRooms.map((room) => (
              <div
                key={room.number}
                className="bg-white rounded-3xl border border-stone-200 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden group"
              >
                <div>
                  {/* Top Bar of card */}
                  <div className="p-6 border-b border-stone-100 flex justify-between items-start">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-xl font-black text-slate-950">Room {room.number}</span>
                        <span className="text-[11px] font-semibold text-stone-500">· {room.floor}</span>
                      </div>
                      <p className="text-xs font-bold text-stone-600 mt-0.5">{room.title}</p>
                    </div>
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-brand-50 text-brand-700 border border-brand-200">
                      {room.tag}
                    </span>
                  </div>

                  {/* Body description */}
                  <div className="p-6 space-y-4 text-left">
                    <p className="text-xs text-stone-600 leading-relaxed">{room.desc}</p>

                    <div className="space-y-1.5">
                      <p className="text-[11px] font-bold text-slate-900 uppercase tracking-wider">Features Included:</p>
                      <div className="flex flex-wrap gap-1.5">
                        {room.amenities.map((item, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-stone-50 text-[11px] text-stone-700 font-medium border border-stone-200/60"
                          >
                            <Check className="w-3 h-3 text-emerald-600" />
                            <span>{item}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Pricing & CTA */}
                <div className="p-6 bg-stone-50 border-t border-stone-100 flex items-center justify-between">
                  <div>
                    <div className="flex items-baseline space-x-1">
                      <span className="text-2xl font-black text-slate-950">₹{room.rent.toLocaleString()}</span>
                      <span className="text-[11px] text-stone-500 font-medium">/ month per bed</span>
                    </div>
                    <div className="flex items-center space-x-1.5 text-[11px] font-semibold text-emerald-700 mt-0.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                      <span>{room.status}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => navigate(`/login?tab=tenant&mode=register&room=${room.number}`)}
                    className="px-4 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold transition flex items-center space-x-1.5 shadow-sm"
                  >
                    <span>Reserve Bed</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* The 4 Billing Rules Explainer */}
      <section id="rules" className="py-20 bg-stone-100/70 border-y border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold text-brand-700 uppercase tracking-widest">Formula Transparency</span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
              The 4 Unbreakable Rules of Habitat Billing
            </h2>
            <p className="text-xs sm:text-sm text-stone-600">
              Clear mathematical definitions guarantee you never argue with roommates or landlords over rent proration or electricity shares.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
            
            {/* Rule 1 */}
            <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm space-y-3">
              <span className="text-[11px] font-black text-brand-700 uppercase tracking-wider">Rule 1</span>
              <h3 className="text-base font-black text-slate-900">Normal Month</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Existing tenant staying the full month pays fixed monthly base rent. Electricity is split by actual days stayed between both roommates.
              </p>
              <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-100 text-[11px] text-stone-700 font-medium">
                Example: 30 days stayed = Full Rent + 50% Electricity Share.
              </div>
            </div>

            {/* Rule 2 */}
            <div className="bg-white p-6 rounded-3xl border border-brand-300 ring-2 ring-brand-500/10 shadow-sm space-y-3">
              <span className="text-[11px] font-black text-emerald-700 uppercase tracking-wider">Rule 2 · The Game Changer</span>
              <h3 className="text-base font-black text-slate-900">Home Vacation</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                If you go home for 15 days, your monthly room rent remains fixed to keep your room, but <strong>electricity is charged ONLY for the 15 days stayed</strong>!
              </p>
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-100 text-[11px] text-emerald-800 font-medium">
                Example: Pooja was in Delhi for 15 days = paid only ₹1,000 electricity.
              </div>
            </div>

            {/* Rule 3 */}
            <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm space-y-3">
              <span className="text-[11px] font-black text-brand-700 uppercase tracking-wider">Rule 3</span>
              <h3 className="text-base font-black text-slate-900">Mid-Month Join</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Joined on the 20th in a 30-day month? Your rent is prorated for exactly 11 days (₹5,000 × 11/30 = ₹1,833.33). You pay ₹0 electricity for prior cycles.
              </p>
              <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-100 text-[11px] text-stone-700 font-medium">
                Example: Aarav joined on 20th Nov = pays only 11 days rent.
              </div>
            </div>

            {/* Rule 4 */}
            <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm space-y-3">
              <span className="text-[11px] font-black text-brand-700 uppercase tracking-wider">Rule 4</span>
              <h3 className="text-base font-black text-slate-900">Permanent Move-Out</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Permanently vacating on 20th? Rent is prorated up to your exact departure day. Status marked as Moved Out so you are excluded from future billing.
              </p>
              <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-100 text-[11px] text-stone-700 font-medium">
                Example: Rohan moved out on 20th = paid 20 days rent + deposit cleared.
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Resident Stories & Verified Testimonials */}
      <section id="reviews" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold text-brand-700 uppercase tracking-widest">Real Community Experiences</span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
              Loved by Working Techies & Students
            </h2>
            <p className="text-xs sm:text-sm text-stone-600">
              Read how our transparent mathematical billing and premium amenities impact daily life at Simran PG.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            
            {/* Review 1 */}
            <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex text-amber-400 space-x-1">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
                </div>
                <p className="text-xs text-stone-700 leading-relaxed">
                  "When I went to Delhi for 15 days during Diwali, Habitat automatically reduced my electricity share to ₹1,000 instead of ₹1,500. In my past PG, the owner would shout at us if we asked for deductions. Habitat is transparent to the rupee!"
                </p>
              </div>
              <div className="pt-3 border-t border-stone-100 flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-xs">
                  PS
                </div>
                <div>
                  <p className="text-xs font-black text-slate-900">Pooja Sharma</p>
                  <p className="text-[10px] text-stone-500">Software Engineer · Resident in Room 101</p>
                </div>
              </div>
            </div>

            {/* Review 2 */}
            <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex text-amber-400 space-x-1">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
                </div>
                <p className="text-xs text-stone-700 leading-relaxed">
                  "I shifted into Room 102 on the 20th of the month. Every other PG demanded a full month’s rent upfront for 10 days of stay. Here, my invoice automatically generated ₹2,016.67 for 11 days. The UPI QR scan gives an instant verified receipt."
                </p>
              </div>
              <div className="pt-3 border-t border-stone-100 flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-800 font-bold flex items-center justify-center text-xs">
                  AP
                </div>
                <div>
                  <p className="text-xs font-black text-slate-900">Aarav Patel</p>
                  <p className="text-[10px] text-stone-500">Fintech Consultant · Resident in Room 102</p>
                </div>
              </div>
            </div>

            {/* Review 3 */}
            <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex text-amber-400 space-x-1">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
                </div>
                <p className="text-xs text-stone-700 leading-relaxed">
                  "The 300 Mbps mesh Wi-Fi is rock solid for Zoom calls and design uploads. Daily housekeeping keeps bathrooms spotless, and having Simran Kaur as a professional, responsive manager makes you feel safe."
                </p>
              </div>
              <div className="pt-3 border-t border-stone-100 flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-purple-100 text-purple-800 font-bold flex items-center justify-center text-xs">
                  AI
                </div>
                <div>
                  <p className="text-xs font-black text-slate-900">Ananya Iyer</p>
                  <p className="text-[10px] text-stone-500">Product Designer · Resident in Room 201</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section id="faq" className="py-20 bg-stone-100/70 border-t border-stone-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          
          <div className="text-center space-y-2">
            <span className="text-xs font-bold text-brand-700 uppercase tracking-widest">Got Questions?</span>
            <h2 className="text-3xl font-black text-slate-950 tracking-tight">Frequently Asked Questions</h2>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm transition"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                  className="w-full p-5 text-left text-xs sm:text-sm font-bold text-slate-900 flex justify-between items-center hover:bg-stone-50"
                >
                  <span>{faq.q}</span>
                  {openFaq === idx ? (
                    <ChevronUp className="w-4 h-4 text-brand-600 flex-shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-stone-400 flex-shrink-0" />
                  )}
                </button>
                {openFaq === idx && (
                  <div className="px-5 pb-5 pt-1 text-xs text-stone-600 border-t border-stone-100 leading-relaxed text-left">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* Conversion Banner */}
      <section className="py-16 bg-slate-950 text-white text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-brand-500/20 text-brand-300 border border-brand-500/30">
            Limited Beds Available
          </span>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight">
            Ready for a Better Co-Living Experience in Bengaluru?
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto">
            Book a physical room walk-through or apply online in less than 2 minutes. Transparent billing guaranteed from Day 1.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              onClick={() => navigate('/login?tab=tenant&mode=register')}
              className="px-6 py-3 rounded-2xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs sm:text-sm shadow-xl transition flex items-center space-x-2"
            >
              <span>Apply for Bed Online</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => navigate('/login?tab=tenant')}
              className="px-6 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs sm:text-sm transition"
            >
              Resident Portal Sign In
            </button>

            <a
              href="#rooms"
              className="px-6 py-3 rounded-2xl bg-transparent border border-slate-700 hover:bg-slate-800 text-slate-300 font-bold text-xs sm:text-sm transition flex items-center space-x-1.5"
            >
              <span>Explore Available Beds</span>
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-white border-t border-stone-200 text-stone-600 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8 text-left">
          
          <div className="space-y-3">
            <div className="flex items-center space-x-1.5">
              <span className="text-xl font-black tracking-tight text-slate-950">
                Habi<span className="text-brand-600">tat</span>
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-brand-500"></span>
            </div>
            <p className="text-[11px] text-stone-500 leading-relaxed">
              Commercial-grade PG co-living management system featuring automated 2-roommate stay-days electricity split architecture.
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-900 uppercase tracking-wider">Property Location</p>
            <p className="text-[11px] text-stone-600 flex items-start space-x-1.5">
              <MapPin className="w-3.5 h-3.5 text-stone-400 mt-0.5 flex-shrink-0" />
              <span>Simran PG, 4th Block, Koramangala, Bengaluru, Karnataka 560034</span>
            </p>
            <p className="text-[11px] text-stone-600 flex items-center space-x-1.5">
              <Phone className="w-3.5 h-3.5 text-stone-400 flex-shrink-0" />
              <span>+91 98765 12345 (Simran Kaur)</span>
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-900 uppercase tracking-wider">Quick Actions</p>
            <ul className="space-y-1.5 text-[11px]">
              <li><button onClick={() => navigate('/login?tab=tenant')} className="hover:text-slate-950">Resident Portal & Bills</button></li>
              <li><a href="#rooms" className="hover:text-slate-950">Available Double Rooms</a></li>
              <li><a href="#calculator" className="hover:text-slate-950">Fair Electricity Calculator</a></li>
              <li><button onClick={() => navigate('/login?tab=tenant&mode=register')} className="hover:text-slate-950">New Resident Application</button></li>
            </ul>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-900 uppercase tracking-wider">Fair Housing</p>
            <p className="text-[11px] text-stone-500">
              © 2026 Habitat PG Management System. All stay-days calculations and electricity proration algorithms are verifiable.
            </p>
          </div>

        </div>
      </footer>

    </div>
  );
}
