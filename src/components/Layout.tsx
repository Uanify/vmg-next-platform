import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Phone,
  ShieldCheck,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import { useVmg } from '../context/VmgContext';

declare global {
  interface Window {
    Swiper?: any;
    L?: any;
  }
}

/* ============================================================================
   1. ESTIMATING SOFTWARE API MODAL ("Schedule a call" / "Request Consultation")
   ============================================================================ */
export function EstimatingConsultationModal() {
  const {
    estimateModalOpen,
    estimatePreselectService,
    closeEstimateModal,
    submitEstimateLead,
    settings,
    services,
  } = useVmg();

  const [fullName, setFullName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [serviceType, setServiceType] = useState('Tilt-Up Construction');
  const [estimatedSqft, setEstimatedSqft] = useState('');
  const [budgetRange, setBudgetRange] = useState('$150,000 – $500,000');
  const [projectLocation, setProjectLocation] = useState('Salt Lake City, UT');
  const [timeline, setTimeline] = useState('Within 60 Days');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [submittedDone, setSubmittedDone] = useState(false);

  useEffect(() => {
    if (estimatePreselectService) {
      setServiceType(estimatePreselectService);
    }
  }, [estimatePreselectService]);

  useEffect(() => {
    if (estimateModalOpen) {
      setStep(1);
      setSubmittedDone(false);
    }
  }, [estimateModalOpen]);

  if (!estimateModalOpen) return null;

  const scopeOptions = [
    ...services.map((s) => s.title),
    ...(services.some((s) => s.title === 'Structural Restoration') ? [] : ['Structural Restoration']),
    'Other / Custom Scope',
  ];
  const budgetOptions = [
    '$30,000 – $150,000',
    '$150,000 – $500,000',
    '$500,000 – $1,500,000',
    '$1.5M – $5.5M+',
    'Flexible / To Be Determined',
  ];
  const timelineOptions = [
    'Immediate / Bidding Now',
    'Within 60 Days',
    'Next Quarter',
    'Preconstruction Planning',
    'Flexible / Exploring Options',
  ];
  const utahCities = ['Salt Lake City, UT', 'Park City, UT', 'Sandy, UT', 'Lehi / Provo, UT', 'Ogden, UT', 'Other Utah Location'];

  const handleClose = () => {
    setSubmittedDone(false);
    setStep(1);
    closeEstimateModal();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 3) {
      setStep((prev) => (prev + 1) as 1 | 2 | 3);
      return;
    }
    if (!fullName.trim() || !email.trim() || !phone.trim()) return;
    setSubmitting(true);
    setTimeout(() => {
      submitEstimateLead({
        fullName: fullName.trim(),
        company: company.trim() || 'Commercial Partner',
        email: email.trim(),
        phone: phone.trim(),
        serviceType,
        estimatedSqft: estimatedSqft.trim() || 'TBD',
        budgetRange,
        projectLocation: projectLocation.trim() || 'Utah',
        timeline,
        message: message.trim() || 'Requesting structural concrete consultation and estimate.',
      });
      setSubmitting(false);
      setSubmittedDone(true);
      setFullName('');
      setCompany('');
      setEmail('');
      setPhone('');
      setEstimatedSqft('');
      setMessage('');
    }, 450);
  };

  const stepsMeta = [
    { num: 1 as const, label: 'Project Scope' },
    { num: 2 as const, label: 'Size & Timeline' },
    { num: 3 as const, label: 'Contact Info' },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
      className="vmg-admin-scope fixed inset-0 z-[9995] flex items-center justify-center bg-[#121214]/85 p-3 sm:p-4 backdrop-blur-md"
    >
      <div className="vmg-modal-animate vmg-std-modal relative max-h-[92dvh] w-full max-w-2xl overflow-y-auto bg-white text-[#121214]">
        {/* Dark Architectural Header + Interactive Stepper Bar */}
        <div
          className="border-b border-white/10 px-6 py-5 text-white sm:px-8 sm:py-6"
          style={{
            background:
              'radial-gradient(circle at 92% 20%, rgba(231, 0, 0, 0.24), transparent 55%), #141416',
          }}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 font-mono-code text-[11px] font-bold uppercase tracking-widest text-[#ff6b6b]">
                <Wrench className="h-3.5 w-3.5" />
                <span>Preconstruction &amp; Estimating Desk</span>
              </div>
              <h2 className="mt-1.5 font-heading text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                {submittedDone ? 'Estimate Request Received' : 'Request Consultation & Project Estimate'}
              </h2>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close modal"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-zinc-200 transition hover:border-[#E70000] hover:bg-[#E70000] hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Connected Horizontal Stepper Timeline */}
          {!submittedDone && (
            <div className="relative mt-6 pt-1">
              {/* Background & Active Progress Track */}
              <div className="absolute left-8 right-8 top-5 h-[2px] bg-white/15" aria-hidden="true">
                <div
                  className="h-full bg-[#E70000] transition-all duration-300"
                  style={{ width: step === 1 ? '0%' : step === 2 ? '50%' : '100%' }}
                />
              </div>
              <div className="relative grid grid-cols-3 gap-2">
                {stepsMeta.map((s) => {
                  const isDone = step > s.num;
                  const isActive = step === s.num;
                  return (
                    <button
                      key={s.num}
                      type="button"
                      onClick={() => {
                        if (s.num <= step) setStep(s.num);
                      }}
                      className="group flex flex-col items-center gap-2 text-center focus:outline-none"
                    >
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-full border-2 font-mono-code text-xs font-extrabold transition-all duration-300 ${
                          isActive
                            ? 'scale-110 border-[#E70000] bg-[#E70000] text-white shadow-[0_0_20px_rgba(231,0,0,0.65)]'
                            : isDone
                            ? 'border-emerald-400 bg-emerald-500 text-white'
                            : 'border-white/25 bg-[#1b1b20] text-zinc-300'
                        }`}
                      >
                        {isDone ? '✓' : `0${s.num}`}
                      </span>
                      <span
                        className={`text-xs font-bold tracking-wide transition-colors ${
                          isActive ? 'text-white' : isDone ? 'text-emerald-300' : 'text-zinc-400'
                        }`}
                      >
                        {s.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Confirmation Screen */}
        {submittedDone ? (
          <div className="bg-white p-8 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h3 className="mt-4 font-heading text-2xl font-extrabold text-[#121214]">
              Thank you! Your request is in.
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-zinc-600">
              Our Utah estimating team has received your <strong>{serviceType}</strong> inquiry for{' '}
              <strong>{projectLocation}</strong> ({budgetRange}) and will follow up shortly.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="mt-6 min-h-[44px] rounded-full bg-[#121214] px-8 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#E70000]"
            >
              Back to Website
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 sm:p-8">
            {/* STEP 1: SCOPE & BUDGET CARDS */}
            {step === 1 && (
              <div className="space-y-5">
                <div>
                  <span className="mb-2.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                    1. Select Concrete / Service Scope
                  </span>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {scopeOptions.map((opt) => {
                      const active = serviceType === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setServiceType(opt)}
                          className={`rounded-xl border px-3.5 py-3 text-left text-xs font-bold transition ${
                            active
                              ? 'border-[#E70000] bg-[#E70000]/8 text-[#121214] shadow-xs ring-1 ring-[#E70000]'
                              : 'border-zinc-200 bg-[#FAFBFC] text-zinc-700 hover:border-zinc-400 hover:bg-white'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span>{opt}</span>
                            {active && <span className="h-2 w-2 shrink-0 rounded-full bg-[#E70000]" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="mb-2.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                    2. Estimated Concrete Budget
                  </span>
                  <div className="grid grid-cols-2 gap-2.5">
                    {budgetOptions.map((opt) => {
                      const active = budgetRange === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setBudgetRange(opt)}
                          className={`rounded-xl border px-4 py-3 text-center font-mono-code text-xs font-bold transition ${
                            active
                              ? 'border-[#121214] bg-[#121214] text-white'
                              : 'border-zinc-200 bg-[#FAFBFC] text-zinc-700 hover:border-zinc-400'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: SIZE, LOCATION & TIMELINE */}
            {step === 2 && (
              <div className="space-y-5">
                <div>
                  <span className="mb-2.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                    Target Mobilization Timeline
                  </span>
                  <div className="grid grid-cols-2 gap-2.5">
                    {timelineOptions.map((opt) => {
                      const active = timeline === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setTimeline(opt)}
                          className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-bold transition ${
                            active
                              ? 'border-[#E70000] bg-[#E70000]/8 text-[#121214] ring-1 ring-[#E70000]'
                              : 'border-zinc-200 bg-[#FAFBFC] text-zinc-700 hover:border-zinc-400'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block w-full">
                    <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                      Estimated Area (SF)
                    </span>
                    <input
                      type="text"
                      placeholder="e.g. 45,000 SF"
                      value={estimatedSqft}
                      onChange={(e) => setEstimatedSqft(e.target.value)}
                      className="min-h-[44px] w-full rounded-xl border border-zinc-300 bg-[#FAFBFC] px-3.5 text-sm text-[#121214] placeholder-zinc-400 focus:border-[#E70000] focus:bg-white focus:outline-none"
                    />
                  </label>
                  <label className="block w-full">
                    <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                      Project Location (Utah)
                    </span>
                    <input
                      type="text"
                      placeholder="Salt Lake City, UT"
                      value={projectLocation}
                      onChange={(e) => setProjectLocation(e.target.value)}
                      className="min-h-[44px] w-full rounded-xl border border-zinc-300 bg-[#FAFBFC] px-3.5 text-sm text-[#121214] placeholder-zinc-400 focus:border-[#E70000] focus:bg-white focus:outline-none"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {utahCities.map((city) => (
                    <button
                      key={city}
                      type="button"
                      onClick={() => setProjectLocation(city)}
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                        projectLocation === city
                          ? 'bg-[#121214] text-white'
                          : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                      }`}
                    >
                      {city}
                    </button>
                  ))}
                </div>

                <label className="block w-full">
                  <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                    Scope Details / Drawing Link / Notes (Optional)
                  </span>
                  <textarea
                    rows={3}
                    placeholder="Describe footings, foundation walls, slabs on grade, tilt-up panels, or restoration requirements..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="min-h-[84px] w-full resize-y rounded-xl border border-zinc-300 bg-[#FAFBFC] p-3.5 text-sm text-[#121214] placeholder-zinc-400 focus:border-[#E70000] focus:bg-white focus:outline-none"
                  />
                </label>
              </div>
            )}

            {/* STEP 3: CONTACT INFO + SUMMARY */}
            {step === 3 && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-xs text-zinc-700">
                  <span className="font-bold text-[#121214]">{serviceType}</span>
                  <span>·</span>
                  <span>{budgetRange}</span>
                  <span>·</span>
                  <span>{projectLocation}</span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block w-full">
                    <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                      Full Name *
                    </span>
                    <input
                      type="text"
                      required
                      placeholder="Wes Johnson"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="min-h-[44px] w-full rounded-xl border border-zinc-300 bg-[#FAFBFC] px-3.5 text-sm text-[#121214] placeholder-zinc-400 focus:border-[#E70000] focus:bg-white focus:outline-none"
                    />
                  </label>
                  <label className="block w-full">
                    <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                      Company / General Contractor
                    </span>
                    <input
                      type="text"
                      placeholder="Westland / Stout / Developer"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      className="min-h-[44px] w-full rounded-xl border border-zinc-300 bg-[#FAFBFC] px-3.5 text-sm text-[#121214] placeholder-zinc-400 focus:border-[#E70000] focus:bg-white focus:outline-none"
                    />
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block w-full">
                    <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                      Email Address *
                    </span>
                    <input
                      type="email"
                      required
                      placeholder="wes@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="min-h-[44px] w-full rounded-xl border border-zinc-300 bg-[#FAFBFC] px-3.5 text-sm text-[#121214] placeholder-zinc-400 focus:border-[#E70000] focus:bg-white focus:outline-none"
                    />
                  </label>
                  <label className="block w-full">
                    <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                      Phone Number *
                    </span>
                    <input
                      type="tel"
                      required
                      placeholder="(801) 555-0199"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="min-h-[44px] w-full rounded-xl border border-zinc-300 bg-[#FAFBFC] px-3.5 text-sm text-[#121214] placeholder-zinc-400 focus:border-[#E70000] focus:bg-white focus:outline-none"
                    />
                  </label>
                </div>
              </div>
            )}

            {/* Stepper Footer Navigation */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-200 pt-4">
              <div className="flex items-center gap-2 text-xs text-zinc-500">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <span>Step {step} of 3 · Sent directly to VMG NeXT</span>
              </div>
              <div className="flex items-center gap-2.5">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={() => setStep((prev) => (prev - 1) as 1 | 2 | 3)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-5 text-xs font-bold uppercase tracking-wider text-zinc-700 transition hover:bg-zinc-100"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> Back
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleClose}
                    className="min-h-[44px] rounded-full border border-zinc-300 bg-white px-5 text-xs font-bold uppercase tracking-wider text-zinc-700 transition hover:bg-zinc-100"
                  >
                    Cancel
                  </button>
                )}

                {step < 3 ? (
                  <button
                    type="button"
                    onClick={() => setStep((prev) => (prev + 1) as 1 | 2 | 3)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#E70000] px-7 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-[#E70000]/25 transition hover:bg-[#121214]"
                  >
                    Continue <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#E70000] px-7 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-[#E70000]/30 transition hover:bg-[#ff1a1a] disabled:opacity-50"
                  >
                    {submitting ? 'Sending Request...' : 'Submit Estimate Request'}
                  </button>
                )}
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   2. EXACT VMG NeXT PRE-FOOTER CTA (.section-call-to-action-bottom)
   ============================================================================ */
export function PreFooterCta({
  badge = 'CONTACT',
  heading = "Ready to Build What’s Next?",
  formHeading = "Let’s build something great on time, on budget, and beyond expectations.",
  phoneSubtext = 'Have a question? Give Us a Call',
  showExploreLinks = false,
}: {
  badge?: string;
  heading?: string;
  formHeading?: string;
  phoneSubtext?: string;
  showExploreLinks?: boolean;
}) {
  const { settings, submitEstimateLead } = useVmg();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState('');
  const [agreed, setAgreed] = useState(true);

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim()) return;
    submitEstimateLead({
      fullName: name.trim(),
      company: 'Website Form Inquiry',
      email: email.trim(),
      phone: phone.trim(),
      serviceType: service || 'Commercial Construction',
      estimatedSqft: 'TBD',
      budgetRange: 'TBD',
      projectLocation: 'Utah',
      timeline: 'Within 60 Days',
      message: `Submitted via ${badge} bottom CTA form.`,
    });
    setName('');
    setEmail('');
    setPhone('');
    setService('');
  };

  return (
    <div className="section-call-to-action-bottom">
      <div className="container">
        <div className="row pb-4">
          <div className="col-xl-6">
            <div className="why-us-content-wrapper">
              <div className="mission-wrapper">
                <p className="why-us home-prefooter-animate">{badge}</p>
              </div>
              <h2 className="why-title home-prefooter-animate-title">{heading}</h2>
              <div className="phone-wrapper home-prefooter-animate-phone">
                <div className="big-red-bullet">
                  <img
                    src="https://vmgnext.com/wp-content/uploads/2025/06/Vector.png"
                    alt="phone icon"
                    className="phone-icon"
                  />
                </div>
                <div className="phone-inner-wrapper">
                  <p className="why-para bottom-para">{phoneSubtext}</p>
                  <a href={`tel:+1${settings.phone.replace(/[^0-9]/g, '')}`} className="header-telephone">
                    <i></i> {settings.phone}
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="col-xl-6">
            <h3 className="home-form-title home-form-title-animate">{formHeading}</h3>
            <div className="wpcf7 no-js" lang="en-US" dir="ltr">
              <form onSubmit={handleQuickSubmit} className="wpcf7-form init" aria-label="Contact form">
                <div className="form-wrapper">
                  <div className="row">
                    <div className="col-md-6">
                      <p>
                        <span className="wpcf7-form-control-wrap">
                          <input
                            size={40}
                            maxLength={400}
                            className="wpcf7-form-control wpcf7-text wpcf7-validates-as-required"
                            required
                            placeholder="Full Name*"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            type="text"
                          />
                        </span>
                      </p>
                    </div>
                    <div className="col-md-6">
                      <p>
                        <span className="wpcf7-form-control-wrap">
                          <input
                            size={40}
                            maxLength={400}
                            className="wpcf7-form-control wpcf7-email wpcf7-validates-as-required wpcf7-text"
                            required
                            placeholder="Email*"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            type="email"
                          />
                        </span>
                      </p>
                    </div>
                  </div>
                  <div className="row">
                    <div className="col-md-6">
                      <p>
                        <span className="wpcf7-form-control-wrap">
                          <input
                            size={40}
                            maxLength={400}
                            className="wpcf7-form-control wpcf7-tel wpcf7-validates-as-required wpcf7-text"
                            required
                            placeholder="Phone Number*"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            type="tel"
                          />
                        </span>
                      </p>
                    </div>
                    <div className="col-md-6">
                      <p>
                        <span className="wpcf7-form-control-wrap">
                          <select
                            className="wpcf7-form-control wpcf7-select wpcf7-validates-as-required"
                            value={service}
                            onChange={(e) => setService(e.target.value)}
                          >
                            <option value="">Select Services</option>
                            <option value="Tilt-Up">Tilt-Up</option>
                            <option value="Water Treatment">Water Treatment</option>
                            <option value="Slabs">Slabs</option>
                            <option value="Educational Facilities">Educational Facilities</option>
                            <option value="Commercial Construction">Commercial Construction</option>
                            <option value="High-End Homes">High-End Homes</option>
                          </select>
                        </span>
                      </p>
                    </div>
                  </div>
                  <div className="form-bottom">
                    <div className="form-radio-section">
                      <p>
                        <span className="wpcf7-form-control-wrap">
                          <span className="wpcf7-form-control wpcf7-checkbox">
                            <span className="wpcf7-list-item first last">
                              <label>
                                <input
                                  type="checkbox"
                                  checked={agreed}
                                  onChange={(e) => setAgreed(e.target.checked)}
                                />
                                <span className="wpcf7-list-item-label">
                                  I have read and agree to your Privacy Policy and Terms of Use.
                                </span>
                              </label>
                            </span>
                          </span>
                        </span>
                      </p>
                    </div>
                    <div className="form-submission">
                      <div className="btn-wrapper">
                        <p>
                          <button type="submit" className="global-btn">
                            <span className="btn-text-wrapper">
                              <span className="btn-text">Schedule a call</span>
                            </span>
                          </button>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>

        {showExploreLinks && (
          <div className="careers-cta-links-row">
            <div className="global-seperator" style={{ margin: '50px 0 40px' }}></div>
            <p className="careers-cta-links-label">Explore More</p>
            <div className="careers-cta-links">
              <Link to="/about-us" className="careers-cta-link">
                About Us
              </Link>
              <Link to="/team" className="careers-cta-link">
                Our Team
              </Link>
              <Link to="/services" className="careers-cta-link">
                Our Services
              </Link>
              <Link to="/careers" className="careers-cta-link">
                Careers
              </Link>
              <Link to="/contact-us" className="careers-cta-link">
                Contact
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   3. EXACT VMG NeXT LEAFLET MAP (.section-contact-maps)
   ============================================================================ */
export function ContactMapSection() {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<any>(null);

  useEffect(() => {
    let timer: any;
    const initLeaflet = () => {
      if (!mapContainerRef.current) return;
      if (mapInstanceRef.current) return;
      if (window.L) {
        try {
          const map = window.L.map(mapContainerRef.current).setView([40.6171431, -111.8568923], 16);
          window.L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
            attribution: '&copy; OpenStreetMap & CartoDB',
            subdomains: 'abcd',
            maxZoom: 19,
          }).addTo(map);
          window.L.marker([40.6171431, -111.8568923])
            .addTo(map)
            .bindPopup('7370 S Creek Rd. STE 204<br>Sandy, Utah 84093')
            .openPopup();
          mapInstanceRef.current = map;
        } catch {
          // ignore duplicate map container errors
        }
      } else {
        timer = setTimeout(initLeaflet, 250);
      }
    };
    initLeaflet();
    return () => {
      if (timer) clearTimeout(timer);
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.remove();
        } catch {
          // ignore
        }
        mapInstanceRef.current = null;
      }
    };
  }, []);

  return (
    <div className="section-contact-maps">
      <div
        ref={mapContainerRef}
        style={{ width: '100%', height: '400px', borderRadius: '12px' }}
      />
    </div>
  );
}

/* ============================================================================
   4. PAGE-WIDE SCROLL REVEAL & COUNTER ANIMATION ENGINE
   ============================================================================ */
function usePageAnimations(pathname: string) {
  useEffect(() => {
    if (pathname === '/admin') return;

    const wrapper = document.getElementById('wrapper');
    if (!wrapper) return;

    // 1. Site-Wide Scroll Reveal Targets (covers every page & section)
    const revealSelectors = [
      '.mission-wrapper',
      '.home-about-wrapper',
      '.metrics-title',
      '.metrics-content-wrapper',
      '.section-metrics .row.pt-4.pb-4',
      '.home-about-title',
      '.home-about-para',
      '.home-services-box',
      '.vmg-trust-item',
      '.testimonials-box',
      '.testi-title',
      '.why-title',
      '.home-form-title',
      '.projects-section-title',
      '.projects-section-desc',
      '.projects-metric-item',
      '.vmg-project-filter-bar',
      '.project-card',
      '.market-card',
      '.capability-card',
      '.service-card',
      '.vmg-point-card',
      '.checkbox-wrapper',
      '.our-mission-wrapper',
      '.who-we-are-wrapper',
      '.review-box',
      '.phone-wrapper',
      '.form-wrapper',
      '.careers-section-title',
      '.careers-why-para',
      '.careers-stat-card',
      '.vmg-career-pathway-card',
      '.vmg-career-step-box',
      '.careers-benefit-card',
      '.careers-position-card',
      '.careers-resume-banner',
      '.careers-video-card',
      '.resto-main-img',
      '.restoration-checklist li',
      '.process-card',
      '.info-card',
      '.contact-form-photo',
      '.section-team-member .col-xxl-6',
      '.vmg-team-toolbar',
      '.vmg-team-card',
      '.vmg-blog-toolbar',
      '.vmg-featured-post',
      '.vmg-blog-card',
      '.vmg-blog-list-row',
      '.vmg-blog-side-card',
      '.vmg-article-tags-box',
      '.vmg-article-cta-box',
      '.vmg-srv-jump-bar',
      '.vmg-srv-card',
      '.vmg-srv-bento-card',
      '.vmg-about-foot-item',
      '.vmg-about-milestone',
      '.vmg-bio-portrait-frame',
      '.vmg-bio-copy',
      '.vmg-blog-quick-item',
      '.vmg-career-reel-card',
      '.footer-section .col-lg-3',
      '.footer-section .col-lg-4',
      '.footer-section .col-lg-2',
    ];

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('vmg-in-view');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    const imgObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('vmg-img-visible');
            imgObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -20px 0px' }
    );

    const lineObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove('vmg-line-hidden');
            entry.target.classList.add('vmg-line-visible');
            lineObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    const animateCounter = (el: HTMLElement) => {
      if (el.dataset.vmgCounted === 'true') return;
      const raw = (el.dataset.vmgOriginal || el.textContent || '').trim();
      el.dataset.vmgOriginal = raw;
      const match = raw.match(/[\d,.]+/);
      if (!match) return;
      el.dataset.vmgCounted = 'true';

      const numStr = match[0];
      const prefix = raw.slice(0, raw.indexOf(numStr));
      const suffix = raw.slice(raw.indexOf(numStr) + numStr.length);
      const target = parseFloat(numStr.replace(',', '.'));
      const decimals = numStr.includes('.') ? 1 : 0;
      const duration = 1650;
      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 4);
        const current = (eased * target).toFixed(decimals);
        el.textContent = `${prefix}${current}${suffix}`;
        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = raw;
        }
      };

      requestAnimationFrame(step);
    };

    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target as HTMLElement);
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );

    const imageSelectors = [
      '.service-card .service-img',
      '.vmg-srv-media img',
      '.who-we-are-img',
      '.section-why-us .img-wrapper img',
      '.resto-main-img',
      '.contact-form-photo',
      '.section-team-member .team-member-img img',
      '.vmg-article-cover-wrap img',
    ];

    const registerTargets = () => {
      const elements = Array.from(
        wrapper.querySelectorAll<HTMLElement>(revealSelectors.join(','))
      );

      elements.forEach((el, idx) => {
        if (el.dataset.vmgObserved === 'true') return;
        el.dataset.vmgObserved = 'true';
        el.classList.add('vmg-anim-item');

        if (
          el.classList.contains('who-we-are-wrapper') ||
          el.classList.contains('phone-wrapper') ||
          el.classList.contains('resto-main-img') ||
          el.classList.contains('contact-form-photo') ||
          el.classList.contains('vmg-blog-list-row')
        ) {
          el.classList.add('vmg-anim-left');
        } else if (
          el.classList.contains('home-about-para') ||
          el.classList.contains('form-wrapper') ||
          el.classList.contains('team-member-img')
        ) {
          el.classList.add('vmg-anim-right');
        } else if (
          el.classList.contains('project-card') ||
          el.classList.contains('market-card') ||
          el.classList.contains('capability-card') ||
          el.classList.contains('vmg-point-card') ||
          el.classList.contains('careers-benefit-card') ||
          el.classList.contains('process-card') ||
          el.classList.contains('info-card') ||
          el.classList.contains('vmg-blog-card') ||
          el.classList.contains('vmg-featured-post') ||
          el.classList.contains('vmg-team-card') ||
          el.classList.contains('careers-stat-card') ||
          el.classList.contains('home-services-box') ||
          el.classList.contains('vmg-career-step-box') ||
          el.classList.contains('vmg-srv-card') ||
          el.classList.contains('vmg-trust-item')
        ) {
          el.classList.add('vmg-anim-scale');
        }
        const staggerMs = (idx % 5) * 65;
        el.style.setProperty('--vmg-delay', `${staggerMs}ms`);
        const rect = el.getBoundingClientRect();
        if (rect.top < (window.innerHeight || 900) * 1.05) {
          el.classList.add('vmg-in-view');
        } else {
          revealObserver.observe(el);
        }
      });

      const images = Array.from(wrapper.querySelectorAll<HTMLElement>(imageSelectors.join(',')));
      images.forEach((img) => {
        if (img.dataset.vmgImgObserved === 'true') return;
        img.dataset.vmgImgObserved = 'true';
        img.classList.add('vmg-img-reveal');
        const rect = img.getBoundingClientRect();
        if (rect.top < (window.innerHeight || 900) * 1.15) {
          img.classList.add('vmg-img-visible');
        } else {
          imgObserver.observe(img);
        }
      });

      // Global Attractive Image Skeleton Loader for all content photos
      const allPhotos = Array.from(wrapper.querySelectorAll<HTMLImageElement>('img'));
      allPhotos.forEach((img) => {
        if (img.dataset.vmgLoaderBound === 'true') return;
        if (
          img.closest('.vmg-navbar-logo, .vmg-intro-center, .footer-logo-wrapper, .vmg-admin-scope aside') ||
          img.classList.contains('mission-icon') ||
          img.classList.contains('vmg-point-icon') ||
          img.classList.contains('info-icon') ||
          img.src.endsWith('.svg')
        ) {
          return;
        }
        img.dataset.vmgLoaderBound = 'true';
        const host = img.parentElement;
        if (!host) return;

        if (img.complete && img.naturalWidth > 0) {
          img.classList.add('vmg-img-loaded');
          return;
        }

        host.classList.add('vmg-img-loader-host');
        img.classList.add('vmg-img-pending');

        const finishLoad = () => {
          host.classList.remove('vmg-img-loader-host');
          img.classList.remove('vmg-img-pending');
          img.classList.add('vmg-img-loaded');
        };

        img.addEventListener('load', finishLoad, { once: true });
        img.addEventListener('error', finishLoad, { once: true });
        window.setTimeout(finishLoad, 4500);
      });

      const lines = Array.from(
        wrapper.querySelectorAll<HTMLElement>('.global-seperator, .global-seperator-dark')
      );
      lines.forEach((line) => {
        if (line.dataset.vmgLineObserved === 'true') return;
        line.dataset.vmgLineObserved = 'true';
        line.classList.add('vmg-line-hidden');
        lineObserver.observe(line);
      });

      const counterEls = Array.from(
        wrapper.querySelectorAll<HTMLElement>(
          '.metrics-number, .review-number, .careers-stat-number, .projects-metric-number'
        )
      );
      counterEls.forEach((el) => {
        if (el.dataset.vmgCounterObserved === 'true') return;
        el.dataset.vmgCounterObserved = 'true';
        counterObserver.observe(el);
      });
    };

    registerTargets();

    // Observe dynamic DOM updates (filters, pagination, view-mode switches)
    const mutationObserver = new MutationObserver(() => {
      registerTargets();
    });
    mutationObserver.observe(wrapper, { childList: true, subtree: true });

    // 2. Continuous Scroll-Reactive Engine (--vmg-p from -1 to 1 across viewport)
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    let rafId = 0;

    const updateScrollReactive = () => {
      rafId = 0;
      const vh = window.innerHeight || 800;

      // Safety sweep: ensure no visible or scrolled-past element ever remains stuck at opacity: 0
      wrapper.querySelectorAll<HTMLElement>('.vmg-anim-item:not(.vmg-in-view)').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < vh * 1.05) {
          el.classList.add('vmg-in-view');
          revealObserver.unobserve(el);
        }
      });

      if (reduceMotion) return;
      const parallaxMedia = wrapper.querySelectorAll<HTMLElement>(
        '.careers-hero-video-wrapper, .hero-video-wrapper, .vmg-featured-media img, .who-we-are-img, .resto-main-img, .contact-form-photo, .section-why-us .img-wrapper img, .vmg-bio-portrait-frame, .section-page-header-photo img'
      );
      parallaxMedia.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -160 || rect.top > vh + 160) return;
        const center = rect.top + rect.height / 2;
        const p = Math.max(-1, Math.min(1, (center - vh / 2) / (vh * 0.72)));
        el.style.setProperty('--vmg-p', p.toFixed(3));
        el.classList.add('vmg-scroll-parallax-media');
      });

      const driftEls = wrapper.querySelectorAll<HTMLElement>(
        '.metrics-title, .home-about-title, .testi-title, .why-title, .projects-section-title, .careers-section-title, .vmg-career-pathway-card, .careers-resume-banner, .about-who-we-are-brandon-dawson-card, .vmg-about-timeline-wrap, .vmg-bio-name'
      );
      driftEls.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -100 || rect.top > vh + 100) return;
        const center = rect.top + rect.height / 2;
        const p = Math.max(-1, Math.min(1, (center - vh / 2) / (vh * 0.8)));
        el.style.setProperty('--vmg-p', p.toFixed(3));
        el.classList.add('vmg-scroll-drift');
      });

      const reactiveCards = wrapper.querySelectorAll<HTMLElement>(
        '.project-card, .market-card, .capability-card, .vmg-point-card, .careers-benefit-card, .careers-position-card, .process-card, .info-card, .vmg-blog-card, .vmg-blog-list-row, .vmg-srv-card, .home-services-box, .vmg-about-milestone, .our-mission-wrapper, .vmg-career-step-box, .testimonials-box'
      );
      reactiveCards.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -100 || rect.top > vh + 100) return;
        const center = rect.top + rect.height / 2;
        const p = Math.max(-1, Math.min(1, (center - vh / 2) / (vh * 0.85)));
        el.style.setProperty('--vmg-p', p.toFixed(3));
        el.style.setProperty('--vmg-abs-p', Math.abs(p).toFixed(3));
        el.classList.add('vmg-scroll-card-react');
      });
    };

    const onScrollReactive = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateScrollReactive);
      }
    };

    window.addEventListener('scroll', onScrollReactive, { passive: true });
    updateScrollReactive();
    const settleTimer1 = window.setTimeout(() => {
      registerTargets();
      updateScrollReactive();
    }, 120);
    const settleTimer2 = window.setTimeout(() => {
      registerTargets();
      updateScrollReactive();
    }, 450);

    // 3. Interactive Spotlight Mouse Tracker on Dark Sections
    const darkSections = Array.from(
      wrapper.querySelectorAll<HTMLElement>(
        '.section-metrics, .section-services, .section-home-testimonials, .projects-markets-section, .careers-testimonials-section, .careers-hero-section, .vmg-article-hero, .vmg-featured-body, .vmg-article-cta-box, .vmg-srv-card--dark, .vmg-blog-masthead, .vmg-career-pathway-card'
      )
    );
    const cleanupSpotlight: Array<() => void> = [];
    darkSections.forEach((sec) => {
      sec.classList.add('vmg-spotlight-active');
      const onMove = (e: MouseEvent) => {
        const rect = sec.getBoundingClientRect();
        sec.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        sec.style.setProperty('--my', `${e.clientY - rect.top}px`);
      };
      sec.addEventListener('mousemove', onMove, { passive: true });
      cleanupSpotlight.push(() => sec.removeEventListener('mousemove', onMove));
    });

    // 4. Subtle 3D Perspective Card Tilt on Desktop Pointer Devices
    const canHoverTilt = window.matchMedia?.('(pointer: fine) and (min-width: 992px)')?.matches;
    const cleanupTilt: Array<() => void> = [];
    if (canHoverTilt) {
      const tiltCards = Array.from(
        wrapper.querySelectorAll<HTMLElement>(
          '.project-card, .market-card, .capability-card, .careers-benefit-card, .process-card, .info-card, .vmg-blog-card, .vmg-team-card, .vmg-point-card, .home-services-box, .vmg-career-step-box'
        )
      );
      tiltCards.forEach((card) => {
        const onCardMove = (e: MouseEvent) => {
          const rect = card.getBoundingClientRect();
          const px = (e.clientX - rect.left) / rect.width - 0.5;
          const py = (e.clientY - rect.top) / rect.height - 0.5;
          card.style.transform = `perspective(900px) rotateX(${(-py * 5).toFixed(2)}deg) rotateY(${(px * 6).toFixed(2)}deg) translateY(-6px)`;
        };
        const onCardLeave = () => {
          card.style.transform = '';
        };
        card.addEventListener('mousemove', onCardMove, { passive: true });
        card.addEventListener('mouseleave', onCardLeave);
        cleanupTilt.push(() => {
          card.removeEventListener('mousemove', onCardMove);
          card.removeEventListener('mouseleave', onCardLeave);
        });
      });
    }

    return () => {
      mutationObserver.disconnect();
      revealObserver.disconnect();
      imgObserver.disconnect();
      lineObserver.disconnect();
      counterObserver.disconnect();
      window.removeEventListener('scroll', onScrollReactive);
      clearTimeout(settleTimer1);
      clearTimeout(settleTimer2);
      if (rafId) cancelAnimationFrame(rafId);
      cleanupSpotlight.forEach((fn) => fn());
      cleanupTilt.forEach((fn) => fn());
    };
  }, [pathname]);
}

/* ============================================================================
   5. MAIN LAYOUT (#wrapper -> header.navbar-black-bg + Outlet + footer#footer)
   ============================================================================ */
const NAV_LINKS = [
  { to: '/services', label: 'Services' },
  { to: '/projects', label: 'Projects' },
  { to: '/about-us', label: 'About' },
  { to: '/team', label: 'Team' },
  { to: '/careers', label: 'Careers' },
  { to: '/blog', label: 'Blog' },
  { to: '/restoration', label: 'Restoration' },
  { to: '/contact-us', label: 'Contact' },
];

export function Layout() {
  const { settings, openEstimateModal, toasts, team, blogs } = useVmg();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showTopBtn, setShowTopBtn] = useState(false);
  const [navScrolled, setNavScrolled] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);

  // Cinematic Split-Curtain Intro Splash (plays on every full load/refresh on public site)
  const [introVisible, setIntroVisible] = useState(() => {
    try {
      return !window.location.hash.includes('/admin');
    } catch {
      return true;
    }
  });
  const [introLeaving, setIntroLeaving] = useState(false);
  const [introPct, setIntroPct] = useState(0);

  useEffect(() => {
    if (!introVisible) return;
    const stepTimer = window.setInterval(() => {
      setIntroPct((p) => (p >= 100 ? 100 : Math.min(100, p + 8)));
    }, 65);
    const leaveTimer = window.setTimeout(() => {
      setIntroLeaving(true);
    }, 1150);
    const hideTimer = window.setTimeout(() => {
      setIntroVisible(false);
    }, 1950);
    return () => {
      clearInterval(stepTimer);
      clearTimeout(leaveTimer);
      clearTimeout(hideTimer);
    };
  }, [introVisible]);

  usePageAnimations(location.pathname);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setMobileOpen(false);
    document.body.style.overflow = '';

    // Dynamic Utah Local SEO Title & Meta Description per Route
    const seoMap: Record<string, { title: string; desc: string }> = {
      '/': {
        title: 'Commercial & Structural Concrete Contractor in Utah | VMG NeXT Construction',
        desc: 'Leading commercial concrete, tilt-up walls, cast-in-place foundations, slabs, and structural restoration contractor serving Salt Lake City, Sandy, Park City & Utah.',
      },
      '/services': {
        title: 'Commercial Concrete & Tilt-Up Services in Utah | VMG NeXT Construction',
        desc: 'Explore VMG NeXT Construction structural concrete services across Utah: Tilt-Up, Slabs, Cast-In-Place, Educational Facilities, Commercial Construction & Water Treatment.',
      },
      '/projects': {
        title: 'Utah Commercial Concrete Project Portfolio | VMG NeXT Construction',
        desc: 'View 220+ completed commercial concrete, warehouse tilt-up, multifamily, hospitality, and school projects across Salt Lake City, Ogden, and Park City, Utah.',
      },
      '/about-us': {
        title: 'About VMG NeXT Construction | 20+ Years Building Utah',
        desc: 'Learn about VMG NeXT Construction in Sandy, Utah—our mission, core values, and structural concrete leadership.',
      },
      '/team': {
        title: 'Leadership & Estimating Team | VMG NeXT Construction Utah',
        desc: 'Meet the VMG NeXT Construction executives, project managers, estimators, and restoration specialists building across Utah.',
      },
      '/careers': {
        title: 'Commercial Construction Careers in Utah | VMG NeXT Construction',
        desc: 'Join Utah’s fastest-growing commercial concrete and structural construction team in Salt Lake City and Sandy, UT.',
      },
      '/blog': {
        title: 'Utah Commercial Concrete & Construction Field Journal | VMG NeXT Blog',
        desc: 'Technical insights on tilt-up concrete, cast-in-place foundations, structural restoration, and commercial construction trends in Utah.',
      },
      '/restoration': {
        title: 'Structural Concrete Restoration Division in Utah | VMG NeXT',
        desc: 'Commercial concrete restoration, wall repairs, concrete pourbacks, and structural rehabilitation across Salt Lake City & Park City, Utah.',
      },
      '/contact-us': {
        title: 'Request a Commercial Concrete Estimate in Utah | Contact VMG NeXT',
        desc: 'Connect with the VMG NeXT Estimating Desk in Sandy, UT for quantity takeoffs, tilt-up feasibility, and commercial concrete consultations.',
      },
      '/admin': {
        title: 'Admin CMS & AI SEO Blog Studio | VMG NeXT Platform',
        desc: 'Internal VMG NeXT content management, Team 360° directory, AI SEO Blog Auto-Publisher, and Estimating Lead CRM.',
      },
    };
    const matchedSeo = seoMap[location.pathname] || seoMap['/'];
    document.title = matchedSeo.title;
    let metaDesc = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content = matchedSeo.desc;
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => {
      setShowTopBtn(window.scrollY > 300);
      setNavScrolled(window.scrollY > 24);
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      if (docHeight > 0) {
        setScrollPct(Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)));
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toggleMobileMenu = () => {
    const next = !mobileOpen;
    setMobileOpen(next);
    document.body.style.overflow = next ? 'hidden' : '';
  };

  const isNavActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(`${path}/`);
  const isAdminRoute = location.pathname === '/admin';

  useLayoutEffect(() => {
    const wpLinks = document.querySelectorAll<HTMLLinkElement>(
      'link[href*="vmgnext.com/wp-content/"]'
    );
    wpLinks.forEach((lnk) => {
      lnk.disabled = isAdminRoute;
    });
    if (isAdminRoute) {
      document.body.classList.remove(
        'home',
        'wp-singular',
        'page-template',
        'page-template-home-template',
        'wp-theme-vmg-next-theme'
      );
      document.body.style.backgroundColor = '#F4F5F7';
    } else {
      document.body.classList.add(
        'home',
        'wp-singular',
        'page-template',
        'page-template-home-template',
        'wp-theme-vmg-next-theme'
      );
      document.body.style.backgroundColor = '';
    }
  }, [isAdminRoute]);

  if (isAdminRoute) {
    return (
      <>
        {toasts.length > 0 && (
          <div className="vmg-admin-scope fixed top-6 right-6 z-[9999] flex max-w-md items-center gap-3 rounded-2xl border border-white/20 bg-[#18181c] px-5 py-3.5 text-sm font-medium text-white shadow-2xl">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-[#E70000]" />
            <span>{toasts[toasts.length - 1].text}</span>
          </div>
        )}
        <Outlet />
      </>
    );
  }

  return (
    <>
      {/* CINEMATIC INTRO SPLASH CURTAIN (Public site only) */}
      {introVisible && !isAdminRoute && (
        <div className={`vmg-intro-overlay ${introLeaving ? 'is-leaving' : ''}`} aria-hidden="true">
          <div className="vmg-intro-curtain vmg-intro-curtain--top" />
          <div className="vmg-intro-curtain vmg-intro-curtain--bottom" />
          <div className="vmg-intro-center">
            <img src={settings.logoHeader} alt="VMG NeXT" className="vmg-intro-logo" />
            <div className="vmg-intro-tagline">
              Utah Commercial Concrete &amp; Tilt-Up Engineering
            </div>
            <div className="vmg-intro-bar-track">
              <div className="vmg-intro-bar-fill" style={{ width: `${introPct}%` }} />
            </div>
            <div className="vmg-intro-meta">
              <span>{introPct}%</span>
              <span>VMG NeXT · UTAH</span>
            </div>
          </div>
        </div>
      )}

      {/* TOP SCROLL PROGRESS INDICATOR */}
      <div className="vmg-top-scroll-progress" style={{ width: `${scrollPct}%` }} />

      <a href="#main" className="visually-hidden-focusable">
        Skip to main content
      </a>

      {/* Toast Notification Banner */}
      {toasts.length > 0 && (
        <div className="vmg-admin-scope fixed top-6 right-6 z-[9999] flex max-w-md items-center gap-3 rounded-2xl border border-white/20 bg-[#18181c] px-5 py-3.5 text-sm font-medium text-white shadow-2xl">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-[#E70000]" />
          <span>{toasts[toasts.length - 1].text}</span>
        </div>
      )}

      <div id="wrapper">
        {/* AWWWARDS-INSPIRED ARCHITECTURAL DESKTOP COMMAND NAVBAR */}
        {!isAdminRoute && (
          <header className={`vmg-navbar ${navScrolled ? 'vmg-navbar--scrolled' : ''}`}>
          {/* Desktop Micro-Utility Bar (collapses smoothly on scroll) */}
          <div className="vmg-nav-utility">
            <div className="container vmg-nav-utility-inner">
              <div className="vmg-nav-utility-left">
                <span className="vmg-nav-util-badge">
                  <span className="vmg-nav-util-dot"></span>
                  UTAH COMMERCIAL CONCRETE &amp; TILT-UP
                </span>
                <span className="vmg-nav-util-sep">·</span>
                <span>SLC · PARK CITY · UTAH COUNTY</span>
              </div>
              <div className="vmg-nav-utility-right">
                <span>PRECONSTRUCTION &amp; ESTIMATING</span>
                <span className="vmg-nav-util-sep">·</span>
                <a href={`mailto:${settings.emailGeneral}`} className="vmg-nav-util-link">
                  {settings.emailGeneral}
                </a>
              </div>
            </div>
          </div>

          <nav className="container vmg-navbar-inner" aria-label="Primary Navigation">
            <Link to="/" className="vmg-navbar-logo">
              <img src={settings.logoHeader} alt="header VMG Next logo" />
            </Link>

            {/* Centered Smoked-Glass Pill Navigation */}
            <div className="vmg-nav-pill-track">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`vmg-nav-link ${isNavActive(item.to) ? 'is-active' : ''}`}
                >
                  {item.label}
                </Link>
              ))}
            </div>

            {/* Dual-Action Procurement Zone (Estimating Desk + CTA) */}
            <div className="vmg-nav-actions">
              <a
                href={`tel:+1${settings.phone.replace(/[^0-9]/g, '')}`}
                className="vmg-nav-phone-chip"
              >
                <span className="vmg-nav-live-dot" aria-hidden="true"></span>
                <span>{settings.phone}</span>
              </a>
              <button
                type="button"
                onClick={() => openEstimateModal()}
                className="vmg-nav-cta-btn"
              >
                <span>Schedule a call</span>
                <i className="fa-solid fa-arrow-right"></i>
              </button>
            </div>

            {/* Compact Mobile Controls (< 1200px) */}
            <div className="vmg-nav-mobile-right">
              <a
                href={`tel:+1${settings.phone.replace(/[^0-9]/g, '')}`}
                className="vmg-nav-mobile-call"
              >
                <i className="fa-solid fa-phone"></i>
                <span>Call</span>
              </a>
              <button
                type="button"
                className={`vmg-burger-btn ${mobileOpen ? 'open' : ''}`}
                id="burger"
                onClick={toggleMobileMenu}
                aria-label="Toggle navigation menu"
                aria-expanded={mobileOpen}
              >
                <span></span>
                <span></span>
                <span></span>
              </button>
            </div>
          </nav>

          {/* Architectural Full-Height Mobile Drawer */}
          <div
            className={`vmg-mobile-drawer ${mobileOpen ? 'open' : ''}`}
            id="mobileMenu"
            style={{
              transform: mobileOpen ? 'translateX(0%)' : 'translateX(100%)',
              opacity: mobileOpen ? 1 : 0,
              visibility: mobileOpen ? 'visible' : 'hidden',
            }}
          >
            <div>
              <div className="vmg-mobile-drawer-top">
                <Link to="/" className="vmg-navbar-logo" onClick={() => setMobileOpen(false)}>
                  <img src={settings.logoHeader} alt="VMG NeXT logo" />
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="vmg-burger-btn open"
                >
                  <span></span>
                  <span></span>
                  <span></span>
                </button>
              </div>

              <div className="vmg-mobile-drawer-links">
                {NAV_LINKS.map((item, idx) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={`vmg-mobile-drawer-link ${isNavActive(item.to) ? 'is-active' : ''}`}
                  >
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <span className="vmg-mobile-drawer-idx">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="vmg-mobile-drawer-label">{item.label}</span>
                    </div>
                    <i
                      className="fa-solid fa-arrow-right"
                      style={{ color: isNavActive(item.to) ? '#E70000' : 'rgba(255,255,255,0.45)' }}
                    ></i>
                  </Link>
                ))}
              </div>
            </div>

            <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '18px' }}>
              <div style={{ display: 'grid', gap: '10px' }}>
                <a
                  href={`tel:+1${settings.phone.replace(/[^0-9]/g, '')}`}
                  className="vmg-nav-phone-chip"
                  style={{ justifyContent: 'center', padding: '12px 16px' }}
                >
                  <span className="vmg-nav-live-dot" aria-hidden="true"></span>
                  <span>Call Estimating: {settings.phone}</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    openEstimateModal();
                  }}
                  className="vmg-nav-cta-btn"
                  style={{ justifyContent: 'center', padding: '13px 20px' }}
                >
                  <span>Schedule Estimating Call</span>
                  <i className="fa-solid fa-arrow-right"></i>
                </button>
              </div>
              <p
                style={{
                  textAlign: 'center',
                  color: 'rgba(255,255,255,0.42)',
                  fontSize: '11.5px',
                  marginTop: '14px',
                }}
              >
                Copyright 2026 © VMG NeXT Construction. All Rights Reserved.
              </p>
            </div>
          </div>
          </header>
        )}

        {/* PAGE CONTENT */}
        <main id="main">
          <Outlet />
        </main>

        {/* UPGRADED ARCHITECTURAL FOOTER (Hidden on standalone /admin Jira Workspace) */}
        {!isAdminRoute && (
          <footer id="footer" className="vmg-pro-footer">
            <div className="vmg-pro-footer-inner">
              {/* Top Pre-Footer Conversion Band */}
              <div className="vmg-pro-footer-cta">
                <div>
                  <span className="vmg-pro-footer-eyebrow">UTAH COMMERCIAL CONCRETE &amp; RESTORATION</span>
                  <h2 className="vmg-pro-footer-headline">
                    Ready to scope your next project?
                  </h2>
                </div>
                <div className="vmg-pro-footer-cta-actions">
                  <button
                    type="button"
                    onClick={() => openEstimateModal()}
                    className="vmg-pro-footer-btn-primary"
                  >
                    Request an Estimate <ArrowUpRight className="h-4 w-4" />
                  </button>
                  <a
                    href={`tel:${settings.phone.replace(/[^0-9]/g, '')}`}
                    className="vmg-pro-footer-btn-secondary"
                  >
                    <Phone className="h-4 w-4 text-emerald-400" />
                    <span>{settings.phone}</span>
                  </a>
                </div>
              </div>

              {/* Main 4-Column Architectural Grid */}
              <div className="vmg-pro-footer-grid">
                {/* Col 1: Brand & Utah Footprint */}
                <div className="vmg-pro-footer-brand">
                  <Link to="/" className="vmg-pro-footer-logo-link">
                    <img src={settings.logoHeader} alt="VMG NeXT Construction" />
                  </Link>
                  <p className="vmg-pro-footer-desc">
                    Pioneering commercial concrete construction across Utah. Specializing in tilt-up panels, structural slabs, cast-in-place foundations, and full structural restoration.
                  </p>
                  <div className="vmg-pro-footer-regions">
                    <span>Salt Lake City</span>
                    <span>Park City</span>
                    <span>Sandy</span>
                    <span>Wasatch Front</span>
                  </div>
                  <div className="vmg-pro-footer-socials">
                    <a href={settings.socialLinkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
                      LinkedIn <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                    <a href={settings.socialInstagram} target="_blank" rel="noreferrer" aria-label="Instagram">
                      Instagram <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                    <a href={settings.socialFacebook} target="_blank" rel="noreferrer" aria-label="Facebook">
                      Facebook <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                    <a href={settings.socialTiktok} target="_blank" rel="noreferrer" aria-label="TikTok">
                      TikTok <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>

                {/* Col 2: Navigation */}
                <div className="vmg-pro-footer-col">
                  <h3 className="vmg-pro-footer-col-title">Company</h3>
                  <ul className="vmg-pro-footer-links">
                    <li><Link to="/services">Services</Link></li>
                    <li><Link to="/projects">Projects</Link></li>
                    <li><Link to="/restoration">Restoration</Link></li>
                    <li><Link to="/about-us">About Us</Link></li>
                    <li><Link to="/team">Leadership &amp; Team</Link></li>
                    <li><Link to="/careers">Careers</Link></li>
                    <li><Link to="/blog">Field Journal</Link></li>
                    <li><Link to="/contact-us">Contact</Link></li>
                  </ul>
                </div>

                {/* Col 3: Divisions */}
                <div className="vmg-pro-footer-col">
                  <h3 className="vmg-pro-footer-col-title">Core Divisions</h3>
                  <ul className="vmg-pro-footer-links">
                    <li><Link to="/services">Tilt-Up Construction</Link></li>
                    <li><Link to="/services">Structural Concrete Slabs</Link></li>
                    <li><Link to="/services">Cast-In-Place Concrete</Link></li>
                    <li><Link to="/restoration">Structural Restoration</Link></li>
                    <li><Link to="/services">Site Concrete &amp; Flatwork</Link></li>
                    <li>
                      <button
                        type="button"
                        onClick={() => openEstimateModal('Preconstruction & Estimating')}
                        className="vmg-pro-footer-link-btn"
                      >
                        Preconstruction Estimating →
                      </button>
                    </li>
                  </ul>
                </div>

                {/* Col 4: Utah HQ Contact Card */}
                <div className="vmg-pro-footer-hq">
                  <h3 className="vmg-pro-footer-col-title">Utah Headquarters</h3>
                  <div className="vmg-pro-footer-hq-card">
                    <div className="vmg-pro-footer-hq-item">
                      <span className="vmg-pro-footer-hq-label">OFFICE ADDRESS</span>
                      <p>{settings.address}</p>
                    </div>
                    <div className="vmg-pro-footer-hq-item">
                      <span className="vmg-pro-footer-hq-label">ESTIMATING &amp; GENERAL</span>
                      <a href={`mailto:${settings.emailGeneral}`}>{settings.emailGeneral}</a>
                    </div>
                    <div className="vmg-pro-footer-hq-item">
                      <span className="vmg-pro-footer-hq-label">DIRECT LINE</span>
                      <a href={`tel:${settings.phone.replace(/[^0-9]/g, '')}`}>{settings.phone}</a>
                    </div>
                    <div className="vmg-pro-footer-hq-item">
                      <span className="vmg-pro-footer-hq-label">OFFICE HOURS</span>
                      <p>Mon – Fri · 7:00 AM – 5:00 PM MST</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Legal Bar */}
              <div className="vmg-pro-footer-bottom">
                <p>© {new Date().getFullYear()} VMG NeXT Construction. All rights reserved.</p>
                <div className="vmg-pro-footer-legal">
                  <Link to="/privacy-policy">Privacy Policy</Link>
                  <span>·</span>
                  <Link to="/terms-of-use">Terms of Use</Link>
                </div>
              </div>
            </div>
          </footer>
        )}
      </div>

      {/* EXACT FIXED BUTTONS (#callBtn & #backToTopBtn) & FLOATING PILL (Public site only) */}
      {!isAdminRoute && (
        <>
          <div className="fixed-buttons-container">
        <a
          id="callBtn"
          href={`tel:${settings.phone.replace(/[^0-9]/g, '')}`}
          title="Call Us"
        >
          <i className="fa-solid fa-phone"></i>
        </a>
        <a
          id="backToTopBtn"
          href="#top"
          title="Go to top"
          className={showTopBtn ? 'show' : ''}
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <i className="fa-solid fa-arrow-up"></i>
        </a>
      </div>

        <Link to="/admin" className="vmg-floating-admin-pill">
          <Sparkles className="h-4 w-4 shrink-0 text-[#E70000]" />
          <span className="sm:hidden">Admin Studio</span>
          <span className="hidden sm:inline">
            Admin CMS &amp; AI Blog ({team.filter((t) => t.visible).length} Team · {blogs.length}{' '}
            Posts)
          </span>
        </Link>
        </>
      )}

      {/* ESTIMATING CONSULTATION MODAL */}
      <EstimatingConsultationModal />
    </>
  );
}
