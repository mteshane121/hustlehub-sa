import { useEffect, useRef, useState } from 'react';
import {
  Bot,
  ImagePlus,
  MessageCircle,
  Mic,
  MicOff,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { buildUtilityAlertFeed, getUtilityConditionLabel } from '../pages/dashboard/utils';
import './AIAssistantWidget.css';

const QUICK_PROMPTS = [
  'Show all alerts',
  'Water status',
  'Electricity status',
  'What should I do?',
];

function getSpeechRecognitionConstructor() {
  if (typeof window === 'undefined') {
    return null;
  }

  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

function buildIncidentSummary(profile, serviceName) {
  const matches = profile.affectedPlaces.filter((item) => item.service === serviceName).slice(0, 2);

  if (matches.length === 0) {
    return `No live ${serviceName.toLowerCase()} incidents are leading the feed right now.`;
  }

  return matches
    .map((item) => `${item.place} is ${item.status.toLowerCase()} (${item.timeLabel || item.updated})`)
    .join('. ');
}

function buildActionAdvice(profile) {
  const hasWaterAlert = profile.water.badge === 'ALERT';
  const hasElectricityAlert = profile.electricity.badge === 'ALERT';

  if (hasWaterAlert && hasElectricityAlert) {
    return 'Both services are under pressure. Charge devices, store backup water if possible, and monitor fresh community confirmations.';
  }

  if (hasWaterAlert) {
    return 'Water conditions are the main risk right now. Store clean water, reduce non-essential use, and watch for pressure changes nearby.';
  }

  if (hasElectricityAlert) {
    return 'Electricity conditions need attention. Charge key devices, switch off sensitive appliances, and keep an eye on the outage timeline.';
  }

  return 'Both services look relatively stable. This is a good time to review upcoming maintenance windows and keep alerts enabled.';
}

function buildAttachmentsNote(attachments) {
  if (!attachments.length) {
    return '';
  }

  return ` I also received ${attachments.length} image attachment${attachments.length === 1 ? '' : 's'} for this search. Image upload is supported here, but automatic photo interpretation is still basic, so a short description helps a lot.`;
}

function buildAlertsSummary(alertFeed) {
  return alertFeed
    .slice(0, 4)
    .map((item) => `${item.service}: ${item.title} (${item.status})`)
    .join(' | ');
}

function buildAssistantReply(input, context, attachments) {
  const query = String(input || '').trim().toLowerCase();
  const { activeArea, alertFeed, profile, userName } = context;
  const alertsSummary = buildAlertsSummary(alertFeed);
  const attachmentsNote = buildAttachmentsNote(attachments);

  if (!query && attachments.length > 0) {
    return `I attached your image${attachments.length === 1 ? '' : 's'} to this search for ${activeArea}. Tell me what you want checked in the photo, like a leaking pipe, no water, or power damage.${attachmentsNote}`;
  }

  if (!query) {
    return `Ask me about ${activeArea}, all alerts, nearby outages, or what action to take next.`;
  }

  if (/(hello|hi|hey|help)/.test(query)) {
    return `Hi ${userName || 'there'}, I can explain all live and planned utility alerts for ${activeArea}, summarize nearby outages, and guide you on next steps.`;
  }

  if (/(all alerts|all notices|all notifications|show alerts|show notices|notice page|alerts page|notifications)/.test(query)) {
    return `For ${activeArea}, the main utility feed is: ${alertsSummary}.${attachmentsNote}`;
  }

  if (/(water|tap|pipe|pressure)/.test(query)) {
    return `${activeArea} water condition is ${getUtilityConditionLabel(profile.water.summary, 'Water').toLowerCase()}. ${profile.water.summary} ${buildIncidentSummary(profile, 'Water')}${attachmentsNote}`;
  }

  if (/(electric|power|lights|load|grid)/.test(query)) {
    return `${activeArea} electricity condition is ${getUtilityConditionLabel(profile.electricity.summary, 'Electricity').toLowerCase()}. ${profile.electricity.summary} ${buildIncidentSummary(profile, 'Electricity')}${attachmentsNote}`;
  }

  if (/(nearby|issue|outage|problem|hotspot|map|location|where)/.test(query)) {
    const topPlaces = profile.affectedPlaces
      .slice(0, 4)
      .map((item) => `${item.place} (${item.service}: ${item.status})`)
      .join(', ');

    return `Your live map is centered on ${activeArea}. The tracked nearby issues right now are ${topPlaces || 'still being updated'}.${attachmentsNote}`;
  }

  if (/(schedule|maintenance|when|planned|calendar)/.test(query)) {
    const plannedItems = alertFeed.filter((item) => item.source === 'Planned notice').slice(0, 3);
    if (plannedItems.length === 0) {
      return `I do not have a planned maintenance window for ${activeArea} yet.${attachmentsNote}`;
    }

    return plannedItems.map((item) => `${item.title} on ${item.time} (${item.meta})`).join(' | ') + attachmentsNote;
  }

  if (/(alert|notice|warning)/.test(query)) {
    return `Here are the main notices around ${activeArea}: ${alertsSummary}.${attachmentsNote}`;
  }

  if (/(report|support|contact|community)/.test(query)) {
    return 'You can open Community Reports to confirm local conditions, use Report Outage to log a new issue, or open Support if you need platform help.';
  }

  if (/(image|photo|picture|attach|attached)/.test(query)) {
    return `You can attach outage photos here and I will keep them with your search context. Automatic photo understanding is still limited in this assistant, so add a short description for the best result.${attachmentsNote}`;
  }

  if (/(what should i do|what do i do|advice|recommend|next step)/.test(query)) {
    return `${buildActionAdvice(profile)}${attachmentsNote}`;
  }

  return `For ${activeArea}, the current alert summary is: ${alertsSummary}. Ask about water, electricity, all alerts, nearby issues, schedules, or support.${attachmentsNote}`;
}

function createAssistantMessage(content) {
  return {
    id: `assistant-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
    role: 'assistant',
    content,
    attachments: [],
  };
}

function createUserMessage(content, attachments = []) {
  return {
    id: `user-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
    role: 'user',
    content,
    attachments,
  };
}

export default function AIAssistantWidget({ activeArea, profile, userName }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [attachments, setAttachments] = useState([]);
  const [messages, setMessages] = useState(() => [
    createAssistantMessage(
      `Hi ${userName || 'there'}, I'm HydroAI Assist. I can help with ${activeArea}, all local utility alerts, nearby outages, and what to do next.`,
    ),
  ]);
  const previousAreaRef = useRef(activeArea);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const recognitionRef = useRef(null);
  const speechRecognitionCtor = getSpeechRecognitionConstructor();
  const alertFeed = buildUtilityAlertFeed(profile, activeArea);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking, open]);

  useEffect(() => {
    if (previousAreaRef.current === activeArea) {
      return;
    }

    previousAreaRef.current = activeArea;
    setMessages((current) => [
      ...current,
      createAssistantMessage(`Location updated. I'm now focused on ${activeArea}.`),
    ]);
  }, [activeArea]);

  useEffect(() => () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  }, []);

  function stopListening() {
    recognitionRef.current?.stop();
    setIsListening(false);
  }

  function toggleListening() {
    if (!speechRecognitionCtor) {
      setMessages((current) => [
        ...current,
        createAssistantMessage('Voice input is not supported in this browser.'),
      ]);
      return;
    }

    if (isListening) {
      stopListening();
      return;
    }

    const recognition = new speechRecognitionCtor();
    recognition.lang = 'en-ZA';
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0]?.transcript || '')
        .join(' ')
        .trim();

      setDraft(transcript);
    };

    recognition.onerror = () => {
      setIsListening(false);
      setMessages((current) => [
        ...current,
        createAssistantMessage('I could not capture your voice clearly. Please try again or type your question.'),
      ]);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  }

  function handleAttachmentSelect(event) {
    const selectedFiles = Array.from(event.target.files || []).slice(0, 4);

    if (!selectedFiles.length) {
      return;
    }

    Promise.all(
      selectedFiles.map(
        (file) =>
          new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () =>
              resolve({
                id: `${file.name}-${file.lastModified}`,
                name: file.name,
                previewUrl: typeof reader.result === 'string' ? reader.result : '',
                type: file.type,
              });
            reader.readAsDataURL(file);
          }),
      ),
    ).then((nextAttachments) => {
      setAttachments((current) => [...current, ...nextAttachments].slice(0, 4));
      event.target.value = '';
    });
  }

  function removeAttachment(attachmentId) {
    setAttachments((current) => current.filter((item) => item.id !== attachmentId));
  }

  function sendMessage(content, messageAttachments = attachments) {
    const trimmed = String(content || '').trim();
    const attachmentsSnapshot = [...messageAttachments];

    if ((!trimmed && attachmentsSnapshot.length === 0) || isThinking) {
      return;
    }

    setMessages((current) => [...current, createUserMessage(trimmed || 'Attached image search', attachmentsSnapshot)]);
    setDraft('');
    setAttachments([]);
    setIsThinking(true);

    window.setTimeout(() => {
      const reply = buildAssistantReply(
        trimmed,
        { activeArea, alertFeed, profile, userName },
        attachmentsSnapshot,
      );
      setMessages((current) => [...current, createAssistantMessage(reply)]);
      setIsThinking(false);
    }, 320);
  }

  function handleSubmit(event) {
    event.preventDefault();
    sendMessage(draft);
  }

  return (
    <div className={`ai-assist ${open ? 'is-open' : ''}`}>
      {open ? (
        <section className="ai-assist__panel" aria-label="HydroAI assistant">
          <header className="ai-assist__header">
            <div className="ai-assist__title-wrap">
              <div className="ai-assist__icon">
                <Sparkles size={16} />
              </div>
              <div>
                <p className="ai-assist__eyebrow">AI Assist</p>
                <h2 className="ai-assist__title">HydroAI Assistant</h2>
              </div>
            </div>
            <button type="button" className="ai-assist__close" onClick={() => setOpen(false)} aria-label="Close assistant">
              <X size={16} />
            </button>
          </header>

          <div className="ai-assist__context">
            <span className="ai-assist__status">Live on {activeArea}</span>
            <span>Water: {getUtilityConditionLabel(profile.water.summary, 'Water')}</span>
            <span>Electricity: {getUtilityConditionLabel(profile.electricity.summary, 'Electricity')}</span>
          </div>

          <div className="ai-assist__messages">
            {messages.map((message) => (
              <article key={message.id} className={`ai-assist__message ai-assist__message--${message.role}`}>
                {message.content ? <p>{message.content}</p> : null}
                {message.attachments?.length ? (
                  <div className="ai-assist__attachment-grid">
                    {message.attachments.map((attachment) => (
                      <figure key={attachment.id} className="ai-assist__attachment-card">
                        <img src={attachment.previewUrl} alt={attachment.name} />
                        <figcaption>{attachment.name}</figcaption>
                      </figure>
                    ))}
                  </div>
                ) : null}
              </article>
            ))}

            {isThinking ? (
              <article className="ai-assist__message ai-assist__message--assistant">
                <p>Thinking about the latest utility context...</p>
              </article>
            ) : null}

            <div ref={messagesEndRef} />
          </div>

          <div className="ai-assist__prompts">
            {QUICK_PROMPTS.map((prompt) => (
              <button key={prompt} type="button" onClick={() => sendMessage(prompt)}>
                {prompt}
              </button>
            ))}
          </div>

          {attachments.length ? (
            <div className="ai-assist__selected-files">
              {attachments.map((attachment) => (
                <div key={attachment.id} className="ai-assist__selected-file">
                  <img src={attachment.previewUrl} alt={attachment.name} />
                  <span>{attachment.name}</span>
                  <button type="button" onClick={() => removeAttachment(attachment.id)} aria-label={`Remove ${attachment.name}`}>
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          ) : null}

          <form className="ai-assist__composer" onSubmit={handleSubmit}>
            <input
              type="text"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Ask about alerts, use voice, or attach outage photos..."
            />

            <div className="ai-assist__composer-actions">
              <input
                ref={fileInputRef}
                className="ai-assist__file-input"
                type="file"
                accept="image/*"
                multiple
                onChange={handleAttachmentSelect}
              />
              <button type="button" className="ai-assist__utility-btn" aria-label="Attach image" onClick={() => fileInputRef.current?.click()}>
                <ImagePlus size={16} />
              </button>
              <button
                type="button"
                className={`ai-assist__utility-btn ${isListening ? 'is-active' : ''}`}
                aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
                onClick={toggleListening}
              >
                {isListening ? <MicOff size={16} /> : <Mic size={16} />}
              </button>
              <button type="submit" aria-label="Send message" disabled={isThinking}>
                <Send size={16} />
              </button>
            </div>
          </form>
        </section>
      ) : null}

      <button type="button" className="ai-assist__fab" onClick={() => setOpen((current) => !current)}>
        <MessageCircle size={18} />
        <span>AI Assist</span>
        <Bot size={16} />
      </button>
    </div>
  );
}
