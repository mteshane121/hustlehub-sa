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
import './Support.css';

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
  const [lookupForm, setLookupForm] = useState({
    area: '',
    reportType: 'Total Outage',
    duration: '1-24 Hours',
  });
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
    <div className="support-page">
      <button type="button" className="page-back-btn" onClick={() => navigate(-1)}>
        <ArrowLeft size={16} />
        Back
      </button>

      <div className="support-page-glow support-page-glow-left" aria-hidden="true" />
      <div className="support-page-glow support-page-glow-right" aria-hidden="true" />

      <nav className="support-topbar">
        <div className="support-topbar-inner">
          <button type="button" className="support-brand" onClick={() => navigate('/dashboard')}>
            <Droplets size={22} />
            <span>HydroAlert</span>
          </button>

          <button type="button" onClick={() => navigate('/login')} className="support-signin-btn">
            Sign In
          </button>
        </div>
      </nav>

      <main className="support-shell">
        <div className="support-hero-grid">
          <Motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            className="support-hero"
          >
            <div className="support-kicker">
              <HelpCircle size={16} />
              <span>Help Center</span>
            </div>
            <h1>How can we help you today?</h1>
            <p className="support-hero-copy">
              Reach HydroAlert support for urgent outage issues, account help, and platform guidance without the clutter or overlap.
            </p>

            <div className="support-channel-grid">
              <article className="support-channel-card">
                <div className="support-channel-icon emergency">
                  <PhoneCall size={20} />
                </div>
                <div>
                  <p className="support-channel-label">Emergency Hotline</p>
                  <p className="support-channel-value">0800 123 456</p>
                </div>
              </article>
              <article className="support-channel-card">
                <div className="support-channel-icon technical">
                  <HeadphonesIcon size={20} />
                </div>
                <div>
                  <p className="support-channel-label">Technical Support</p>
                  <p className="support-channel-value">Live Chat</p>
                </div>
              </article>
              <article className="support-channel-card">
                <div className="support-channel-icon assistant">
                  <Bot size={20} />
                </div>
                <div>
                  <p className="support-channel-label">AI Assistant</p>
                  <p className="support-channel-value">Instant guidance</p>
                </div>
              </article>
            </div>
          </Motion.div>

          <Motion.div
            id="contact"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            className="support-card support-card-strong"
          >
            <form
              className="support-form"
              onSubmit={handleSupportSubmit}
            >
              <div className="support-card-head">
                <h2>Contact support</h2>
                <p>Send your issue and our team will follow up using your contact details.</p>
              </div>
              <input
                type="text"
                value={requestForm.fullName}
                onChange={(event) => updateRequestField('fullName', event.target.value)}
                placeholder="Full Name"
                className="support-input"
              />
              <input
                type="email"
                value={requestForm.email}
                onChange={(event) => updateRequestField('email', event.target.value)}
                placeholder="Email Address"
                className="support-input"
              />
              <textarea
                value={requestForm.issue}
                onChange={(event) => updateRequestField('issue', event.target.value)}
                placeholder="Describe your issue..."
                className="support-input support-textarea"
              />
              <button type="submit" className="support-primary-btn">
                Submit Request
              </button>
              {requestStatus ? (
                <p className="support-form-status">{requestStatus}</p>
              ) : null}
            </form>
          </Motion.div>
        </div>

        <Motion.section
          id="ai-agent"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          className="support-card support-ai-card"
        >
          <div className="support-section-head">
            <h2 className="support-section-title">
              <Bot size={20} />
              AI Agent Assistant
            </h2>
            <span className="support-online-badge">Online</span>
          </div>
          <p className="support-section-copy">
            Ask about outage reporting, location coverage, support channels, or how to use the platform.
          </p>

          <div className="support-chat-history">
            {chatHistory.map((entry, index) => (
              <div
                key={`${entry.role}-${index}`}
                className={`support-chat-bubble ${entry.role === 'agent' ? 'is-agent' : 'is-user'}`}
              >
                {entry.text}
              </div>
            ))}
          </div>

          <div className="support-prompt-row">
            {aiQuickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => submitQuestion(prompt)}
                className="support-prompt-btn"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form
            className="support-chat-form"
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
              className="support-input"
            />
            <button
              type="submit"
              className="support-icon-btn"
              aria-label="Send question"
            >
              <Send size={16} />
            </button>
          </form>
        </Motion.section>

        <div className="support-resource-grid">
          <Motion.section
            id="download"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            className="support-card"
          >
            <h2 className="support-section-title">
              <Download size={20} />
              Download the app
            </h2>
            <p className="support-section-copy">
              HydroAlert mobile app is available for Android and iOS. Download options can be linked below.
            </p>
            <div className="support-action-row">
              <button
                type="button"
                onClick={() => focusContactSection('Please send me the Android app download link.')}
                className="support-primary-btn"
              >
                Android
              </button>
              <button
                type="button"
                onClick={() => focusContactSection('Please send me the iOS app download link.')}
                className="support-secondary-btn"
              >
                iOS
              </button>
            </div>
          </Motion.section>

          <Motion.section
            id="faq"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            className="support-card"
          >
            <h2 className="support-section-title">FAQ</h2>
            <div className="support-faq-list">
              {faqItems.map((item) => (
                <article key={item.question} className="support-faq-item">
                  <h3>{item.question}</h3>
                  <p>{item.answer}</p>
                </article>
              ))}
            </div>
          </Motion.section>
        </div>

        <Motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="support-lookup-header"
        >
          <span>Quick Status Lookup</span>
        </Motion.div>

        <Motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="support-lookup-card"
        >
          <div className="support-lookup-grid">
            <label className="support-lookup-field">
              <span className="support-lookup-label">
                <MapPin size={18} />
                Select Area
              </span>
              <input
                type="text"
                value={lookupForm.area}
                onChange={(event) =>
                  setLookupForm((current) => ({ ...current, area: event.target.value }))
                }
                placeholder="e.g. Cape Town Metro"
                className="support-lookup-input"
              />
            </label>

            <label className="support-lookup-field">
              <span className="support-lookup-label">
                <AlertTriangle size={18} />
                Report Type
              </span>
              <select
                value={lookupForm.reportType}
                onChange={(event) =>
                  setLookupForm((current) => ({ ...current, reportType: event.target.value }))
                }
                className="support-lookup-input"
              >
                <option>Total Outage</option>
                <option>Low Pressure</option>
                <option>Leak</option>
              </select>
            </label>

            <label className="support-lookup-field">
              <span className="support-lookup-label">
                <Clock size={18} />
                Duration
              </span>
              <select
                value={lookupForm.duration}
                onChange={(event) =>
                  setLookupForm((current) => ({ ...current, duration: event.target.value }))
                }
                className="support-lookup-input"
              >
                <option>1-24 Hours</option>
                <option>2+ Days</option>
                <option>Scheduled</option>
              </select>
            </label>

            <button onClick={() => navigate('/dashboard')} className="support-search-btn">
              Search <Search size={18} />
            </button>
          </div>
        </Motion.div>
      </main>
    </div>
  );
}

