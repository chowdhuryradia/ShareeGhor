import React, { useState, useEffect } from 'react';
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

const TRUSTED_EMAIL_DOMAINS = [
  'gmail.com',
  'googlemail.com',
  'yahoo.com',
  'yahoo.co.uk',
  'outlook.com',
  'hotmail.com',
  'live.com',
  'icloud.com',
  'me.com',
  'proton.me',
  'protonmail.com',
];

export default function Auth({ redirectMessage, onBackHome, onLoginSuccess }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [countryCode, setCountryCode] = useState('+880');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // OTP স্টেটসমূহ
  const [otpStep, setOtpStep] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [enteredOtp, setEnteredOtp] = useState('');
  const [otpTimer, setOtpTimer] = useState(0);
  const [otpInfoMsg, setOtpInfoMsg] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const selectedCountry =
    COUNTRY_CODES.find((c) => c.code === countryCode) || COUNTRY_CODES[0];

  useEffect(() => {
    if (otpTimer <= 0) return;
    const interval = setInterval(() => {
      setOtpTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [otpTimer]);

  const isValidEmail = (emailStr) => {
    const trimmed = emailStr.trim().toLowerCase();
    const emailRegex = /^[a-zA-Z0-9._%+-]{2,}@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(trimmed)) return false;

    const [localPart, domain] = trimmed.split('@');
    if (!localPart || localPart.length < 2) return false;

    const blockedDomains = [
      'test.com',
      'example.com',
      'fake.com',
      'mailinator.com',
      'tempmail.com',
      'yopmail.com',
      '10minutemail.com',
      'guerrillamail.com',
      'abc.com',
      'xyz.com',
    ];
    if (blockedDomains.includes(domain)) return false;

    const isTrustedProvider = TRUSTED_EMAIL_DOMAINS.includes(domain);
    const isInstitutional =
      domain.endsWith('.edu') ||
      domain.endsWith('.edu.bd') ||
      domain.endsWith('.ac.bd') ||
      domain.endsWith('.gov.bd') ||
      domain.endsWith('.org');

    return isTrustedProvider || isInstitutional;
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

  // ধাপ ১: ভ্যালিডেশন চেক ও OTP পাঠানো
  const sendVerificationOtp = async () => {
    const cleanEmail = email.trim().toLowerCase();
    const newOtp = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(newOtp);
    setEnteredOtp('');
    setOtpTimer(60);
    setLoading(true);

    try {
      const res = await fetch('http://localhost:5000/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: cleanEmail,
          name: name.trim(),
          otp: newOtp,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.mailSent) {
          setOtpInfoMsg(`✔ A 6-digit verification code has been sent to ${cleanEmail}.`);
        } else {
          setOtpInfoMsg(
            `✔ Verification OTP sent to ${cleanEmail} (Demo Code: ${newOtp})`
          );
        }
      } else {
        setOtpInfoMsg(
          `✔ Verification OTP generated for ${cleanEmail} (Code: ${newOtp})`
        );
      }
    } catch {
      setOtpInfoMsg(
        `✔ Verification OTP generated for ${cleanEmail} (Code: ${newOtp})`
      );
    } finally {
      setLoading(false);
      setOtpStep(true);
    }
  };

  // ধাপ ২: OTP ভেরিফাই করে অ্যাকাউন্ট তৈরি করা
  const completeRegistrationAfterOtp = async () => {
    setErrorMsg('');
    if (!enteredOtp.trim() || enteredOtp.trim().length !== 6) {
      setErrorMsg('Please enter the 6-digit OTP sent to your email.');
      return;
    }

    if (enteredOtp.trim() !== generatedOtp) {
      setErrorMsg('Invalid OTP code. Please check and try again.');
      return;
    }

    setLoading(true);
    const cleanEmail = email.trim().toLowerCase();
    const normalizedPhone =
      countryCode === '+880' && phone.startsWith('0') ? phone.slice(1) : phone;
    const fullPhone = `${countryCode}${normalizedPhone}`;

    try {
      const res = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: name.trim(),
          email: cleanEmail,
          phone: fullPhone,
          password,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.message || 'Registration failed.');
        setLoading(false);
        return;
      }

      const userData = data.user || data;
      localStorage.setItem('shareeghor_user', JSON.stringify(userData));
      onLoginSuccess(userData);
    } catch {
      const savedProfiles = JSON.parse(
        localStorage.getItem('shareeghor_profiles') || '{}'
      );
      const newUser = {
        name: name.trim(),
        email: cleanEmail,
        phone: fullPhone,
      };
      savedProfiles[cleanEmail] = newUser;
      localStorage.setItem('shareeghor_profiles', JSON.stringify(savedProfiles));
      localStorage.setItem('shareeghor_user', JSON.stringify(newUser));
      onLoginSuccess(newUser);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setErrorMsg('');

    // যদি ইতিমধ্যে OTP ধাপে থাকে তবে OTP ভেরিফাই করবে
    if (isSignUp && otpStep) {
      await completeRegistrationAfterOtp();
      return;
    }

    const newFieldErrors = {};
    const missingFields = [];

    if (isSignUp && !name.trim()) {
      newFieldErrors.name = 'Full name is required.';
      missingFields.push('Full Name');
    }

    if (!email.trim()) {
      newFieldErrors.email = 'Email address is required.';
      missingFields.push('Email Address');
    } else if (!isValidEmail(email)) {
      newFieldErrors.email =
        'Enter a real email address (e.g., name@gmail.com, yahoo.com, outlook.com).';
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

    if (Object.keys(newFieldErrors).length > 0) {
      setFieldErrors(newFieldErrors);
      if (missingFields.length > 0) {
        setErrorMsg(
          `Please fill up required fields first: ${missingFields.join(', ')}.`
        );
      } else {
        setErrorMsg('Please fix the highlighted errors below before continuing.');
      }
      return;
    }

    setFieldErrors({});

    // Sign Up হলে আগে Email OTP পাঠাবে
    if (isSignUp) {
      await sendVerificationOtp();
      return;
    }

    // Sign In লজিক
    setLoading(true);
    const cleanEmail = email.trim().toLowerCase();

    try {
      const res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: cleanEmail, password }),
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
      const savedProfiles = JSON.parse(
        localStorage.getItem('shareeghor_profiles') || '{}'
      );
      const existingUser = savedProfiles[cleanEmail] || {
        name: cleanEmail.split('@')[0],
        email: cleanEmail,
        phone: 'Not provided',
      };
      localStorage.setItem('shareeghor_user', JSON.stringify(existingUser));
      onLoginSuccess(existingUser);
    } finally {
      setLoading(false);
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
        <h2>
          {isSignUp
            ? otpStep
              ? 'Verify Your Email'
              : 'Create Account'
            : 'Welcome Back'}
        </h2>
        <p className="sg-auth-sub">
          {isSignUp
            ? otpStep
              ? 'Enter the 6-digit OTP code to verify your email address.'
              : 'Join ShareeGhor to save your cart and track royal handloom orders.'
            : 'Sign in with your registered email to access your wardrobe & cart.'}
        </p>

        {redirectMessage && <div className="sg-auth-notice">{redirectMessage}</div>}
        {errorMsg && <div className="sg-auth-error">{errorMsg}</div>}

        <form className="sg-auth-form" autoComplete="off" onSubmit={handleSubmit}>
          {isSignUp && otpStep ? (
            <>
              {otpInfoMsg && (
                <div
                  style={{
                    background: '#f5ede3',
                    border: '1px solid #d4af37',
                    color: '#3d161d',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    fontSize: '0.84rem',
                    marginBottom: '12px',
                    textAlign: 'center',
                  }}
                >
                  {otpInfoMsg}
                </div>
              )}

              <div className="sg-auth-field">
                <label>6-Digit Verification OTP *</label>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  placeholder="Enter 6-digit OTP"
                  value={enteredOtp}
                  onChange={(e) =>
                    setEnteredOtp(e.target.value.replace(/\D/g, ''))
                  }
                  style={{
                    textAlign: 'center',
                    letterSpacing: '6px',
                    fontSize: '1.15rem',
                    fontWeight: 700,
                  }}
                  autoFocus
                />
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '0.82rem',
                  marginBottom: '12px',
                  color: '#5c4749',
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setOtpStep(false);
                    setErrorMsg('');
                  }}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#4e0c18',
                    textDecoration: 'underline',
                    cursor: 'pointer',
                    padding: 0,
                  }}
                >
                  ← Change Email
                </button>

                {otpTimer > 0 ? (
                  <span>Resend OTP in {otpTimer}s</span>
                ) : (
                  <button
                    type="button"
                    onClick={sendVerificationOtp}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#4e0c18',
                      fontWeight: 600,
                      textDecoration: 'underline',
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    Resend OTP
                  </button>
                )}
              </div>

              <button
                type="submit"
                className="sg-auth-submit-btn"
                disabled={loading}
              >
                {loading ? 'Verifying...' : 'Verify OTP & Create Account'}
              </button>
            </>
          ) : (
            <>
              {isSignUp && (
                <div className="sg-auth-field">
                  <label>Full Name *</label>
                  <input
                    type="text"
                    name="sg_fullname"
                    autoComplete="off"
                    placeholder="Enter your full name"
                    value={name}
                    className={fieldErrors.name ? 'sg-input-invalid' : ''}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (fieldErrors.name)
                        setFieldErrors((prev) => ({ ...prev, name: '' }));
                    }}
                  />
                  {fieldErrors.name && (
                    <span className="sg-field-err-text">{fieldErrors.name}</span>
                  )}
                </div>
              )}

              <div className="sg-auth-field">
                <label>Email Address *</label>
                <input
                  type="email"
                  name={isSignUp ? 'sg_signup_email' : 'sg_login_email'}
                  autoComplete="off"
                  placeholder="you@gmail.com"
                  value={email}
                  className={fieldErrors.email ? 'sg-input-invalid' : ''}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email)
                      setFieldErrors((prev) => ({ ...prev, email: '' }));
                  }}
                />
                {fieldErrors.email && (
                  <span className="sg-field-err-text">{fieldErrors.email}</span>
                )}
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
                      name="sg_phone"
                      autoComplete="off"
                      inputMode="numeric"
                      placeholder={selectedCountry.placeholder}
                      value={phone}
                      className={fieldErrors.phone ? 'sg-input-invalid' : ''}
                      onChange={handlePhoneChange}
                      maxLength={11}
                    />
                  </div>
                  {fieldErrors.phone && (
                    <span className="sg-field-err-text">{fieldErrors.phone}</span>
                  )}
                </div>
              )}

              <div className="sg-auth-field">
                <label>Password *</label>
                <div
                  style={{
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name={isSignUp ? 'sg_signup_password' : 'sg_login_password'}
                    autoComplete={isSignUp ? 'new-password' : 'current-password'}
                    placeholder="Minimum 6 characters"
                    value={password}
                    style={{ width: '100%', paddingRight: '42px' }}
                    className={fieldErrors.password ? 'sg-input-invalid' : ''}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (fieldErrors.password)
                        setFieldErrors((prev) => ({ ...prev, password: '' }));
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    title={showPassword ? 'Hide password' : 'Show password'}
                    style={{
                      position: 'absolute',
                      right: '12px',
                      background: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#5c4749',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '4px',
                    }}
                  >
                    {showPassword ? (
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </svg>
                    ) : (
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
                {fieldErrors.password && (
                  <span className="sg-field-err-text">
                    {fieldErrors.password}
                  </span>
                )}
              </div>

              <button
                type="submit"
                className="sg-auth-submit-btn"
                disabled={loading}
              >
                {loading
                  ? 'Please wait...'
                  : isSignUp
                  ? 'Send OTP & Continue'
                  : 'Sign In'}
              </button>
            </>
          )}
        </form>

        <div className="sg-auth-switch">
          {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setOtpStep(false);
              setEnteredOtp('');
              setErrorMsg('');
              setFieldErrors({});
              setShowPassword(false);
            }}
          >
            {isSignUp ? 'Sign In' : 'Create Account'}
          </button>
        </div>
      </div>
    </div>
  );
}