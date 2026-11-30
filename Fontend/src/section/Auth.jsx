import React, { useState } from 'react';
import './Auth.css';

const COUNTRY_CODES = [
  { code: '+880', country: 'BD', digits: 10, placeholder: '17XXXXXXXX' },
  { code: '+91', country: 'IN', digits: 10, placeholder: '98XXXXXXXX' },
  { code: '+1', country: 'US', digits: 10, placeholder: '2025550199' },
  { code: '+44', country: 'UK', digits: 10, placeholder: '7911123456' },
  { code: '+971', country: 'AE', digits: 9, placeholder: '501234567' },
  { code: '+966', country: 'SA', digits: 9, placeholder: '501234567' },
  { code: '+60', country: 'MY', digits: 9, placeholder: '123456789' },
  { code: '+65', country: 'SG', digits: 8, placeholder: '81234567' },
];

export default function Auth({ redirectMessage, onBackHome, onLoginSuccess }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [countryCode, setCountryCode] = useState('+880');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const selectedCountry =
    COUNTRY_CODES.find((c) => c.code === countryCode) || COUNTRY_CODES[0];

  const isValidEmail = (emailStr) => {
    const trimmed = emailStr.trim().toLowerCase();
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(trimmed)) return false;

    const blockedDomains = ['test.com', 'example.com', 'fake.com', 'mailinator.com', 'tempmail.com'];
    const domain = trimmed.split('@')[1];
    return !blockedDomains.includes(domain);
  };

  const isValidPhone = (phoneStr) => {
    const cleanDigits = phoneStr.replace(/\D/g, '');
    if (countryCode === '+880') {
      return /^(01[3-9]\d{8}|1[3-9]\d{8})$/.test(cleanDigits);
    }
    return cleanDigits.length >= 7 && cleanDigits.length <= 12;
  };

  const handlePhoneChange = (e) => {
    const onlyNums = e.target.value.replace(/\D/g, '');
    setPhone(onlyNums);
    if (fieldErrors.phone) setFieldErrors((prev) => ({ ...prev, phone: '' }));
  };

  const handleSubmit = async () => {
    setErrorMsg('');
    const newFieldErrors = {};
    const missingFields = [];

    // ১. খালি ঘরগুলো চেক করা
    if (isSignUp && !name.trim()) {
      newFieldErrors.name = 'Full name is required.';
      missingFields.push('Full Name');
    }

    if (!email.trim()) {
      newFieldErrors.email = 'Email address is required.';
      missingFields.push('Email Address');
    } else if (!isValidEmail(email)) {
      newFieldErrors.email = 'Enter a valid email (e.g., name@gmail.com).';
    }

    if (isSignUp) {
      if (!phone.trim()) {
        newFieldErrors.phone = 'Mobile number is required.';
        missingFields.push('Mobile Number');
      } else if (!isValidPhone(phone)) {
        newFieldErrors.phone =
          countryCode === '+880'
            ? 'Enter a valid BD number (e.g., 17XXXXXXXX).'
            : `Enter a valid ${selectedCountry.digits}-digit number.`;
      }
    }

    if (!password) {
      newFieldErrors.password = 'Password is required.';
      missingFields.push('Password');
    } else if (password.length < 6) {
      newFieldErrors.password = 'Password must be at least 6 characters.';
    }

    // কোনো ঘর খালি বা ভুল থাকলে সাবমিট আটকে পরিষ্কার মেসেজ দেখানো
    if (Object.keys(newFieldErrors).length > 0) {
      setFieldErrors(newFieldErrors);
      if (missingFields.length > 0) {
        setErrorMsg(`Please fill up required fields first: ${missingFields.join(', ')}.`);
      } else {
        setErrorMsg('Please fix the highlighted errors below before continuing.');
      }
      return;
    }

    setFieldErrors({});
    setLoading(true);
    const cleanEmail = email.trim().toLowerCase();
    const normalizedPhone =
      countryCode === '+880' && phone.startsWith('0') ? phone.slice(1) : phone;
    const fullPhone = isSignUp ? `${countryCode}${normalizedPhone}` : '';

    try {
      const endpoint = isSignUp
        ? 'http://localhost:5000/api/auth/register'
        : 'http://localhost:5000/api/auth/login';

      const payload = isSignUp
        ? { name: name.trim(), email: cleanEmail, phone: fullPhone, password }
        : { email: cleanEmail, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.message || 'Invalid email or password.');
        setLoading(false);
        return;
      }

      const userData = data.user || data;
      localStorage.setItem('shareeghor_user', JSON.stringify(userData));
      onLoginSuccess(userData);
    } catch {
      const savedProfiles = JSON.parse(localStorage.getItem('shareeghor_profiles') || '{}');

      if (isSignUp) {
        const newUser = {
          name: name.trim(),
          email: cleanEmail,
          phone: fullPhone,
        };
        savedProfiles[cleanEmail] = newUser;
        localStorage.setItem('shareeghor_profiles', JSON.stringify(savedProfiles));
        localStorage.setItem('shareeghor_user', JSON.stringify(newUser));
        onLoginSuccess(newUser);
      } else {
        const existingUser = savedProfiles[cleanEmail] || {
          name: cleanEmail.split('@')[0],
          email: cleanEmail,
          phone: 'Not provided',
        };
        localStorage.setItem('shareeghor_user', JSON.stringify(existingUser));
        onLoginSuccess(existingUser);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="sg-auth-page">
      <div className="sg-auth-topbar">
        <button type="button" onClick={onBackHome} className="sg-auth-back-btn">
          ← Back to Home
        </button>
      </div>

      <div className="sg-auth-card">
        <span className="sg-auth-kicker">SHAREEGHOR ROYAL CLUB</span>
        <h2>{isSignUp ? 'Create Account' : 'Welcome Back'}</h2>
        <p className="sg-auth-sub">
          {isSignUp
            ? 'Join ShareeGhor to save your cart and track royal handloom orders.'
            : 'Sign in with your registered email to access your wardrobe & cart.'}
        </p>

        {redirectMessage && <div className="sg-auth-notice">{redirectMessage}</div>}
        {errorMsg && <div className="sg-auth-error">{errorMsg}</div>}

        <div className="sg-auth-form" onKeyDown={handleKeyDown}>
          {isSignUp && (
            <div className="sg-auth-field">
              <label>Full Name *</label>
              <input
                type="text"
                placeholder="Enter your full name"
                value={name}
                className={fieldErrors.name ? 'sg-input-invalid' : ''}
                onChange={(e) => {
                  setName(e.target.value);
                  if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: '' }));
                }}
              />
              {fieldErrors.name && <span className="sg-field-err-text">{fieldErrors.name}</span>}
            </div>
          )}

          <div className="sg-auth-field">
            <label>Email Address *</label>
            <input
              type="email"
              placeholder="you@gmail.com"
              value={email}
              className={fieldErrors.email ? 'sg-input-invalid' : ''}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: '' }));
              }}
            />
            {fieldErrors.email && <span className="sg-field-err-text">{fieldErrors.email}</span>}
          </div>

          {isSignUp && (
            <div className="sg-auth-field">
              <label>Mobile Number *</label>
              <div className="sg-phone-input-group">
                <select
                  value={countryCode}
                  onChange={(e) => {
                    setCountryCode(e.target.value);
                    setPhone('');
                  }}
                  aria-label="Country Code"
                  className="sg-country-select"
                >
                  {COUNTRY_CODES.map((item) => (
                    <option key={item.code} value={item.code}>
                      {item.country} ({item.code})
                    </option>
                  ))}
                </select>

                <input
                  type="tel"
                  inputMode="numeric"
                  placeholder={selectedCountry.placeholder}
                  value={phone}
                  className={fieldErrors.phone ? 'sg-input-invalid' : ''}
                  onChange={handlePhoneChange}
                  maxLength={11}
                />
              </div>
              {fieldErrors.phone && <span className="sg-field-err-text">{fieldErrors.phone}</span>}
            </div>
          )}

          <div className="sg-auth-field">
            <label>Password *</label>
            <input
              type="password"
              placeholder="Minimum 6 characters"
              value={password}
              className={fieldErrors.password ? 'sg-input-invalid' : ''}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: '' }));
              }}
            />
            {fieldErrors.password && (
              <span className="sg-field-err-text">{fieldErrors.password}</span>
            )}
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            className="sg-auth-submit-btn"
            disabled={loading}
          >
            {loading
              ? 'Please wait...'
              : isSignUp
              ? 'Create Account'
              : 'Sign In'}
          </button>
        </div>

        <div className="sg-auth-switch">
          {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setErrorMsg('');
              setFieldErrors({});
            }}
          >
            {isSignUp ? 'Sign In' : 'Create Account'}
          </button>
        </div>
      </div>
    </div>
  );
}