import React, { useEffect, useState } from 'react';
import { motion as Motion } from 'framer-motion';
import {
  ArrowLeft,
  Droplets,
  MapPin,
  AlertTriangle,
  Clock,
  Search,
  HelpCircle,
  PhoneCall,
  HeadphonesIcon,
  Bot,
  Send,
  Download,
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

const provinces = [
  'Eastern Cape',
  'Free State',
  'Gauteng',
  'KwaZulu-Natal',
  'Limpopo',
  'Mpumalanga',
  'Northern Cape',
  'North West',
  'Western Cape',
];

const aiQuickPrompts = [
  'How do I report a water outage?',
  'How do I contact support?',
  'Do you cover all provinces?',
];

const faqItems = [
  {
    question: 'How do I report a water outage?',
    answer: 'Open Water Outage Reports from the home menu, search your location, then submit your outage details.',
  },
  {
    question: 'Where can I find community reports?',
    answer: 'Use the Community Reports menu option to open the dashboard report tracker.',
  },
  {
    question: 'How do I get help quickly?',
    answer: 'Use this support page for hotline details, the contact form, or the AI agent assistant.',
  },
];

const getAiResponse = (input) => {
  const normalized = input.toLowerCase();
  const matchedProvince = provinces.find((province) => normalized.includes(province.toLowerCase()));

  if (matchedProvince) {
    return `Yes, ${matchedProvince} is supported. We cater for all 9 provinces in South Africa.`;
  }

  if (normalized.includes('province') || normalized.includes('cover all')) {
    return `HydroAlert supports all 9 provinces: ${provinces.join(', ')}.`;
  }

  if (normalized.includes('report') || normalized.includes('outage') || normalized.includes('low pressure')) {
    return 'Go to Water Outage Reports from the home menu, then submit your outage details for tracking.';
  }

  if (normalized.includes('community')) {
    return 'Open Community Reports from the home menu to view and track submissions.';
  }

  if (normalized.includes('contact') || normalized.includes('support') || normalized.includes('help')) {
    return 'Use the Contact section on this page for hotline details or submit a support request form.';
  }

  if (normalized.includes('download') || normalized.includes('app')) {
    return 'Scroll to the Download section on this page for mobile app download options.';
  }

  if (normalized.includes('faq')) {
    return 'Scroll to the FAQ section on this page for common customer questions.';
  }

  return 'I can help with outage reporting, navigation, support contacts, FAQ, app download, and province coverage.';
};

export default function Support() {
  const navigate = useNavigate();
  const location = useLocation();
  const [question, setQuestion] = useState('');
  const [requestForm, setRequestForm] = useState({
    fullName: '',
    email: '',
    issue: '',
  });
  const [requestStatus, setRequestStatus] = useState('');
  const [chatHistory, setChatHistory] = useState([
    {
      role: 'agent',
      text: 'I am HydroAlert AI Agent. Ask me any question about using the platform.',
    },
  ]);

  useEffect(() => {
    if (!location.hash) return;

    const target = location.hash.replace('#', '');
    const scrollToSection = () => {
      document.getElementById(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    setTimeout(scrollToSection, 50);
  }, [location.hash]);

  const submitQuestion = (input) => {
    const trimmedQuestion = input.trim();
    if (!trimmedQuestion) return;

    setChatHistory((previous) => [
      ...previous,
      { role: 'user', text: trimmedQuestion },
      { role: 'agent', text: getAiResponse(trimmedQuestion) },
    ]);
    setQuestion('');
  };

  const updateRequestField = (field, value) => {
    setRequestForm((current) => ({ ...current, [field]: value }));
    setRequestStatus('');
  };

  const focusContactSection = (prefillIssue = '') => {
    if (prefillIssue) {
      setRequestForm((current) => ({
        ...current,
        issue: current.issue || prefillIssue,
      }));
      setRequestStatus('We prefilled the request for you. Submit it and the team can follow up.');
    }

    window.setTimeout(() => {
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 0);
  };

  const handleSupportSubmit = (event) => {
    event.preventDefault();

    if (!requestForm.fullName.trim() || !requestForm.email.trim() || !requestForm.issue.trim()) {
      setRequestStatus('Please fill in your name, email address, and issue details.');
      return;
    }

    setRequestStatus('Support request captured. A team member will contact you using the details you provided.');
    setRequestForm({
      fullName: '',
      email: '',
      issue: '',
    });
  };

  return (
    <div
      className="min-h-screen text-white font-sans relative flex flex-col overflow-hidden"
      style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
    >
      <button type="button" className="page-back-btn" onClick={() => navigate(-1)}>
        <ArrowLeft size={16} />
        Back
      </button>

      {/* Background Decor */}
      <div className="absolute top-[30%] left-[5%] w-[400px] h-[400px] bg-cyan-600/10 blur-[120px] rounded-full pointer-events-none" />

      {/* Navigation */}
      <nav className="w-full px-8 py-6 relative z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center bg-black/40 backdrop-blur-xl border border-white/5 rounded-3xl px-8 py-4 shadow-2xl">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/dashboard')}>
            <Droplets className="text-cyan-400" size={24} />
            <span className="text-lg font-black tracking-tighter">HYDROALERT</span>
          </div>

          <button 
            onClick={() => navigate('/login')}
            className="bg-white/5 text-white px-8 py-2.5 rounded-full text-xs font-bold hover:bg-white/10 transition-all border border-white/10"
          >
            Sign In
          </button>
        </div>
      </nav>

      <main className="flex-1 flex flex-col relative z-10 w-full max-w-7xl mx-auto px-8 pt-16 pb-24">

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center mb-20">
          <Motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            className="max-w-xl"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-500/10 border border-cyan-500/20 mb-6">
              <HelpCircle className="text-cyan-400" size={16} />
              <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">Help Center</span>
            </div>
            <h1 className="text-5xl font-black mb-6">How can we help you today?</h1>
            <p className="text-lg text-slate-400">Our support team is available 24/7 to assist with critical water outage reports and account issues.</p>

            <div className="mt-10 flex gap-6">
              <div className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/10">
                <PhoneCall className="text-cyan-400" size={24} />
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Emergency Hotline</p>
                  <p className="font-mono text-lg text-white">0800 123 456</p>
                </div>
              </div>
              <div className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/10">
                <HeadphonesIcon className="text-blue-400" size={24} />
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Technical Support</p>
                  <p className="font-mono text-lg text-white">Live Chat</p>
                </div>
              </div>
            </div>
          </Motion.div>

          <Motion.div
            id="contact"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            className="w-full"
          >
            <form
              className="glass-card p-8 flex flex-col gap-4 bg-white/5 border border-white/10"
              onSubmit={handleSupportSubmit}
            >
              <h3 className="text-xl font-bold mb-4">Contact support</h3>
              <input
                type="text"
                value={requestForm.fullName}
                onChange={(event) => updateRequestField('fullName', event.target.value)}
                placeholder="Full Name"
                className="bg-black/50 border border-white/10 rounded-xl p-4 text-sm w-full focus:outline-none focus:border-cyan-500"
              />
              <input
                type="email"
                value={requestForm.email}
                onChange={(event) => updateRequestField('email', event.target.value)}
                placeholder="Email Address"
                className="bg-black/50 border border-white/10 rounded-xl p-4 text-sm w-full focus:outline-none focus:border-cyan-500"
              />
              <textarea
                value={requestForm.issue}
                onChange={(event) => updateRequestField('issue', event.target.value)}
                placeholder="Describe your issue..."
                className="bg-black/50 border border-white/10 rounded-xl p-4 text-sm w-full h-32 resize-none focus:outline-none focus:border-cyan-500"
              />
              <button type="submit" className="bg-cyan-500 text-black font-bold py-4 rounded-xl mt-2 hover:bg-cyan-400 transition-colors">
                Submit Request
              </button>
              {requestStatus ? (
                <p className="text-sm font-semibold text-cyan-200">{requestStatus}</p>
              ) : null}
            </form>
          </Motion.div>
        </div>

        <Motion.section
          id="ai-agent"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-5xl mx-auto mb-14 rounded-3xl border border-white/10 bg-black/40 p-6"
        >
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="text-xl font-black inline-flex items-center gap-2">
              <Bot size={20} className="text-cyan-400" />
              AI Agent Assistant
            </h2>
            <span className="text-[11px] uppercase tracking-widest text-emerald-300 font-bold">Online</span>
          </div>

          <div className="space-y-3 max-h-64 overflow-y-auto pr-1 mb-4">
            {chatHistory.map((entry, index) => (
              <div
                key={`${entry.role}-${index}`}
                className={`rounded-xl p-3 text-sm border ${
                  entry.role === 'agent'
                    ? 'bg-cyan-500/10 border-cyan-400/20 text-cyan-50'
                    : 'bg-white/10 border-white/20 text-white'
                }`}
              >
                {entry.text}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 mb-4">
            {aiQuickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => submitQuestion(prompt)}
                className="text-xs border border-white/20 rounded-full px-3 py-1.5 bg-white/5 hover:bg-white/10"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form
            className="flex gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              submitQuestion(question);
            }}
          >
            <input
              type="text"
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="Ask how to navigate the site or report water outages..."
              className="flex-1 bg-black/50 border border-white/10 rounded-xl p-3 text-sm w-full focus:outline-none focus:border-cyan-500"
            />
            <button
              type="submit"
              className="bg-cyan-500 text-black font-bold px-4 rounded-xl hover:bg-cyan-400 transition-colors inline-flex items-center justify-center"
              aria-label="Send question"
            >
              <Send size={16} />
            </button>
          </form>
        </Motion.section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full max-w-5xl mx-auto mb-16">
          <Motion.section
            id="download"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl border border-white/10 bg-black/40 p-6"
          >
            <h2 className="text-xl font-black inline-flex items-center gap-2 mb-3">
              <Download size={20} className="text-cyan-400" />
              Download the app
            </h2>
            <p className="text-slate-300 text-sm mb-4">
              HydroAlert mobile app is available for Android and iOS. Download options can be linked below.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => focusContactSection('Please send me the Android app download link.')}
                className="bg-cyan-500 text-black font-bold px-4 py-2 rounded-xl hover:bg-cyan-400 transition-colors"
              >
                Android
              </button>
              <button
                type="button"
                onClick={() => focusContactSection('Please send me the iOS app download link.')}
                className="bg-white/10 text-white font-bold px-4 py-2 rounded-xl border border-white/15 hover:bg-white/20 transition-colors"
              >
                iOS
              </button>
            </div>
          </Motion.section>

          <Motion.section
            id="faq"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl border border-white/10 bg-black/40 p-6"
          >
            <h2 className="text-xl font-black mb-3">FAQ</h2>
            <div className="space-y-3">
              {faqItems.map((item) => (
                <article key={item.question} className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <h3 className="font-bold text-sm mb-1">{item.question}</h3>
                  <p className="text-slate-300 text-sm">{item.answer}</p>
                </article>
              ))}
            </div>
          </Motion.section>
        </div>

        <Motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="w-full text-center mb-6"
        >
          <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Quick Status Lookup</span>
        </Motion.div>

        <Motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-col md:flex-row items-stretch md:items-center bg-white rounded-[2.5rem] p-2 pr-2 shadow-[0_0_50px_rgba(34,211,238,0.1)] w-full max-w-5xl mx-auto"
        >
          <div className="flex-1 flex items-center gap-4 px-6 py-4 border-b md:border-b-0 md:border-r border-slate-200">
            <MapPin className="text-slate-400 shrink-0" size={20} />
            <div className="flex flex-col w-full">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Select Area</span>
              <input
                type="text"
                placeholder="e.g. Cape Town Metro"
                className="bg-transparent text-slate-800 font-bold placeholder:text-slate-400 focus:outline-none w-full"
              />
            </div>
          </div>

          <div className="flex-1 flex items-center gap-4 px-6 py-4 border-b md:border-b-0 md:border-r border-slate-200">
            <AlertTriangle className="text-slate-400 shrink-0" size={20} />
            <div className="flex flex-col w-full">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Report Type</span>
              <select className="bg-transparent text-slate-800 font-bold focus:outline-none appearance-none cursor-pointer w-full">
                <option>Total Outage</option>
                <option>Low Pressure</option>
                <option>Leak</option>
              </select>
            </div>
          </div>

          <div className="flex-1 flex items-center gap-4 px-6 py-4">
            <Clock className="text-slate-400 shrink-0" size={20} />
            <div className="flex flex-col w-full">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Duration</span>
              <select className="bg-transparent text-slate-800 font-bold focus:outline-none appearance-none cursor-pointer w-full">
                <option>1-24 Hours</option>
                <option>2+ Days</option>
                <option>Scheduled</option>
              </select>
            </div>
          </div>

          <button
            onClick={() => navigate('/dashboard')}
            className="bg-[#1a222f] text-white px-10 py-5 rounded-[2rem] font-bold flex items-center justify-center gap-3 hover:bg-cyan-600 transition-all active:scale-95 shrink-0"
          >
            Search <Search size={18} />
          </button>
        </Motion.div>
      </main>
    </div>
  );
}

