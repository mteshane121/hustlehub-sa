import { useState } from 'react';
import { ArrowRight, Check, Eye, EyeOff, Lock, MapPin, Phone, User, X } from 'lucide-react';
import HydroLogo from './HydroLogo';
import './AuthFormCard.css';
import { setStoredDistrict } from '../utils/userContext';

const SA_MOBILE_REGEX = /^(?:\+27|0)(?:6[0-9]|7[1-9]|8[1-4])[0-9]{7}$/;

function normalizePhone(phone) {
  return phone.replace(/[^\d+]/g, '');
}

export default function AuthFormCard({
  mode,
  onSuccess,
  onClose,
}) {
  const isLogin = mode === 'login';
  const [firstName, setFirstName] = useState('');
  const [surname, setSurname] = useState('');
  const [district, setDistrict] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const hasPassword = password.trim().length > 0;

  const handleSubmit = (event) => {
    event.preventDefault();

    const nextErrors = {};
    const normalizedPhone = normalizePhone(phone);

    if (!isLogin && !firstName.trim()) {
      nextErrors.firstName = 'Name is required.';
    }

    if (!isLogin && !surname.trim()) {
      nextErrors.surname = 'Surname is required.';
    }

    if (!isLogin && !district.trim()) {
      nextErrors.district = 'District is required.';
    }

    if (!normalizedPhone) {
      nextErrors.phone = 'Cell number is required.';
    } else if (!SA_MOBILE_REGEX.test(normalizedPhone)) {
      nextErrors.phone = 'Enter a valid South African mobile number, for example 082 123 4567.';
    }

    if (!password) {
      nextErrors.password = 'Password is required.';
    }

    setFieldErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const formattedPhone = normalizedPhone.startsWith('+27')
      ? normalizedPhone
      : `+27 ${normalizedPhone.replace(/^0/, '')}`;
    const nowIso = new Date().toISOString();

    localStorage.setItem('hydro_cellNumber', formattedPhone);
    localStorage.setItem('hydro_last_login', nowIso);

    if (!isLogin) {
      localStorage.setItem('hydro_firstName', firstName.trim());
      localStorage.setItem('hydro_lastName', surname.trim());
      localStorage.setItem('hydro_surname', surname.trim());
      localStorage.setItem('hydro_accountType', 'Registered User');
      setStoredDistrict(district.trim(), { syncLocation: true });

      if (!localStorage.getItem('hydro_registeredAt')) {
        localStorage.setItem('hydro_registeredAt', nowIso);
      }
    } else if (!localStorage.getItem('hydro_accountType')) {
      localStorage.setItem('hydro_accountType', 'Returning User');
    }

    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      onSuccess?.();
    }, 700);
  };

  const clearFieldError = (field) => {
    setFieldErrors((current) => {
      if (!current[field]) {
        return current;
      }

      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  return (
    <section className="auth-card" aria-labelledby="auth-card-title">
      <div className="auth-card__header">
        <div className="auth-card__brand">
          <HydroLogo size="small" />
        </div>

        {onClose ? (
          <button type="button" className="auth-card__close" onClick={onClose} aria-label="Close popup">
            <X size={18} />
          </button>
        ) : null}
      </div>

      <div className="auth-card__intro">
        <h2 id="auth-card-title">{isLogin ? 'Sign in' : 'Create account'}</h2>
        <p>
          {isLogin
            ? 'Access your HydroAlert dashboard.'
            : 'Join community-driven water and electricity monitoring.'}
        </p>
      </div>

      <form className="auth-card__form" onSubmit={handleSubmit} noValidate>
        {!isLogin ? (
          <div className="auth-card__name-grid">
            <label className="auth-card__field">
              <span>Name *</span>
              <div className={`auth-card__input-shell ${fieldErrors.firstName ? 'is-error' : ''}`}>
                <User size={17} />
                <input
                  type="text"
                  placeholder="Name"
                  value={firstName}
                  onChange={(event) => {
                    setFirstName(event.target.value);
                    clearFieldError('firstName');
                  }}
                  autoComplete="given-name"
                  required
                />
              </div>
              {fieldErrors.firstName ? <small className="auth-card__field-error">{fieldErrors.firstName}</small> : null}
            </label>

            <label className="auth-card__field">
              <span>Surname *</span>
              <div className={`auth-card__input-shell ${fieldErrors.surname ? 'is-error' : ''}`}>
                <User size={17} />
                <input
                  type="text"
                  placeholder="Surname"
                  value={surname}
                  onChange={(event) => {
                    setSurname(event.target.value);
                    clearFieldError('surname');
                  }}
                  autoComplete="family-name"
                  required
                />
              </div>
              {fieldErrors.surname ? <small className="auth-card__field-error">{fieldErrors.surname}</small> : null}
            </label>
          </div>
        ) : null}

        {!isLogin ? (
          <label className="auth-card__field">
            <span>District *</span>
            <div className={`auth-card__input-shell ${fieldErrors.district ? 'is-error' : ''}`}>
              <MapPin size={17} />
              <input
                type="text"
                placeholder="e.g. Ekurhuleni"
                value={district}
                onChange={(event) => {
                  setDistrict(event.target.value);
                  clearFieldError('district');
                }}
                autoComplete="address-level2"
                required
              />
            </div>
            {fieldErrors.district ? <small className="auth-card__field-error">{fieldErrors.district}</small> : null}
          </label>
        ) : null}

        <label className="auth-card__field">
          <span>Cell Number *</span>
          <div className={`auth-card__input-shell ${fieldErrors.phone ? 'is-error' : ''}`}>
            <Phone size={17} />
            <input
              type="tel"
              placeholder="+27 82 123 4567"
              value={phone}
              onChange={(event) => {
                setPhone(event.target.value);
                clearFieldError('phone');
              }}
              autoComplete="tel"
              required
            />
          </div>
          {fieldErrors.phone ? <small className="auth-card__field-error">{fieldErrors.phone}</small> : null}
        </label>

        <label className="auth-card__field">
          <span>Password *</span>
          <div
            className={`auth-card__input-shell auth-card__input-shell--password ${fieldErrors.password ? 'is-error' : ''} ${hasPassword ? 'is-success' : ''}`}
          >
            <Lock size={17} />
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                clearFieldError('password');
              }}
              autoComplete={isLogin ? 'current-password' : 'new-password'}
              required
            />
            {hasPassword ? (
              <span className="auth-card__status-icon" aria-hidden="true">
                <Check size={16} />
              </span>
            ) : null}
            <button
              type="button"
              className="auth-card__icon-button"
              onClick={() => setShowPassword((current) => !current)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {fieldErrors.password ? <small className="auth-card__field-error">{fieldErrors.password}</small> : null}
        </label>

        <button type="submit" className="auth-card__submit" disabled={loading}>
          <span>{loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Create Account'}</span>
          {loading ? null : <ArrowRight size={18} />}
        </button>
      </form>
    </section>
  );
}
