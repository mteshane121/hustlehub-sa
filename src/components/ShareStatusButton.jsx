import { Share2 } from 'lucide-react';
import { useState } from 'react';
import './AppMonetization.css';

export default function ShareStatusButton({ text, className = '', buttonClassName = '' }) {
  const [message, setMessage] = useState('');

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ text });
        setMessage('Share sheet opened.');
        return;
      }

      await navigator.clipboard.writeText(text);
      setMessage('Share card copied. Paste it into WhatsApp, SMS, or social.');
    } catch {
      setMessage('Sharing is not available on this device right now.');
    }
  };

  return (
    <div className={className}>
      <button
        type="button"
        className={`app-share-btn ${buttonClassName}`.trim()}
        onClick={handleShare}
      >
        <Share2 size={15} />
        Share update
      </button>
      {message && <p className="app-share-note">{message}</p>}
    </div>
  );
}
