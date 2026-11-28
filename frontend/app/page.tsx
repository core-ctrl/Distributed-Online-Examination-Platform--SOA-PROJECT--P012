'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck,
  UserCheck,
  Lock,
  Mail,
  AlertCircle,
  Cpu,
  ArrowRight,
  KeyRound,
  CheckCircle2,
  RefreshCw,
  ArrowLeft,
  Sparkles,
  Shield,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { authApi } from '@/lib/api/authApi';
import { UserRole } from '@/lib/types';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<'LOGIN' | 'OTP'>('LOGIN');

  // Form states
  const [role, setRole] = useState<UserRole>('STUDENT');
  const [emailOrId, setEmailOrId] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // OTP state (6 digits)
  const [otpDigits, setOtpDigits] = useState<string[]>(Array(6).fill(''));
  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [resendTimer, setResendTimer] = useState<number>(30);
  const [canResend, setCanResend] = useState<boolean>(false);
  const [mockOtpHint, setMockOtpHint] = useState<string | null>(null);
  const [otpSuccessMsg, setOtpSuccessMsg] = useState<string | null>(null);

  // Forgot password modal
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState(false);

  // Resend OTP countdown timer logic
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (step === 'OTP' && resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    } else if (resendTimer === 0) {
      setCanResend(true);
    }
    return () => clearInterval(interval);
  }, [step, resendTimer]);

  // Step 1: Handle Initial Login Submit -> Triggers OTP 2FA Step
  const handleInitiateLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!emailOrId.trim()) {
      setError(role === 'STUDENT' ? 'Please enter your Student ID or Email.' : 'Please enter your Admin Email.');
      return;
    }
    if (!password) {
      setError('Please enter your password to proceed.');
      return;
    }

    setIsLoading(true);

    try {
      // Trigger OTP dispatch call to backend API (or frontend mock fallback)
      const res = await authApi.sendOtp({
        emailOrId: emailOrId.trim(),
        role,
      });

      if (res.mockOtp) {
        setMockOtpHint(res.mockOtp);
      }
      setStep('OTP');
      setResendTimer(30);
      setCanResend(false);
      // Focus first OTP box on transition
      setTimeout(() => otpInputRefs.current[0]?.focus(), 150);
    } catch (err: any) {
      setError(err.message || 'Verification initialization failed.');
    } finally {
      setIsLoading(false);
    }
  };

  // Step 2: Handle OTP Submission
  const handleVerifyOtpSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);

    const fullOtp = otpDigits.join('');
    if (fullOtp.length < 6) {
      setError('Please enter the full 6-digit OTP code.');
      return;
    }

    setIsLoading(true);

    try {
      const response = await authApi.verifyOtp({
        emailOrId: emailOrId.trim(),
        otp: fullOtp,
        role,
      });

      setOtpSuccessMsg('OTP Verified! Redirecting to secure portal...');

      setTimeout(() => {
        if (response.user.role === 'STUDENT') {
          router.push('/student/dashboard');
        } else if (response.user.role === 'ADMIN') {
          router.push('/admin/dashboard');
        } else {
          setError('Unauthorized role returned from authentication gateway.');
          setIsLoading(false);
        }
      }, 900);
    } catch (err: any) {
      setError(err.message || 'Invalid or expired OTP code. Please check and try again.');
      setIsLoading(false);
    }
  };

  // OTP Input handlers
  const handleOtpDigitChange = (index: number, value: string) => {
    const cleanValue = value.replace(/[^0-9]/g, '');
    if (!cleanValue && value !== '') return;

    const newOtp = [...otpDigits];
    newOtp[index] = cleanValue.slice(-1);
    setOtpDigits(newOtp);

    if (cleanValue && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }

    if (newOtp.every((d) => d !== '') && index === 5) {
      setTimeout(() => {
        handleVerifyOtpSubmit();
      }, 100);
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/[^0-9]/g, '').slice(0, 6);
    if (!pastedData) return;

    const newOtp = Array(6).fill('');
    for (let i = 0; i < pastedData.length; i++) {
      newOtp[i] = pastedData[i];
    }
    setOtpDigits(newOtp);

    const nextIndex = Math.min(pastedData.length, 5);
    otpInputRefs.current[nextIndex]?.focus();

    if (pastedData.length === 6) {
      setTimeout(() => {
        handleVerifyOtpSubmit();
      }, 150);
    }
  };

  const fillDemoOtp = () => {
    const code = (mockOtpHint || '849201').split('');
    setOtpDigits(code);
    setError(null);
    otpInputRefs.current[5]?.focus();
  };

  const handleResendOtp = async () => {
    if (!canResend) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await authApi.sendOtp({ emailOrId: emailOrId.trim(), role });
      if (res.mockOtp) setMockOtpHint(res.mockOtp);
      setResendTimer(30);
      setCanResend(false);
      setOtpDigits(Array(6).fill(''));
      otpInputRefs.current[0]?.focus();
    } catch (err: any) {
      setError('Failed to resend OTP.');
    } finally {
      setIsLoading(false);
    }
  };

  const fillDemoStudent = () => {
    setRole('STUDENT');
    setEmailOrId('student@evalupro.edu');
    setPassword('student123');
    setError(null);
  };

  const fillDemoAdmin = () => {
    setRole('ADMIN');
    setEmailOrId('admin@evalupro.edu');
    setPassword('admin123');
    setError(null);
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail) return;
    setForgotSuccess(true);
    setTimeout(() => {
      setShowForgotModal(false);
      setForgotSuccess(false);
      setForgotEmail('');
    }, 2000);
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 text-slate-800 font-sans select-none">
      {/* Left Column: Branding (Visible on md+) */}
      <div className="hidden md:flex flex-col flex-1 bg-primary text-white p-12 justify-between relative overflow-hidden">
        {/* Subtle Background Pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(#2563EB_1px,transparent_1px)] [background-size:24px_24px] opacity-20 pointer-events-none" />
        <div className="absolute -top-32 -left-32 w-[32rem] h-[32rem] bg-secondary/30 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="z-10">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-xl bg-white text-primary flex items-center justify-center shadow-lg">
              <Shield className="w-6 h-6" />
            </div>
            <h1 className="text-3xl font-black tracking-tight">EvaluPro</h1>
          </div>
          <h2 className="text-4xl font-bold leading-tight max-w-md mt-16 text-slate-100">
            Enterprise Online <br /> Examination Platform
          </h2>
          <p className="mt-6 text-lg text-slate-300 max-w-md leading-relaxed">
            Secure, reliable, and intelligent evaluation engine powered by Service-Oriented Architecture.
          </p>
        </div>

        <div className="z-10 mt-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 border border-white/20 text-xs font-mono text-cyan-300 shadow-inner backdrop-blur-md">
            <Cpu className="w-4 h-4 text-cyan-400" />
            <span>SOA MICROSERVICES ONLINE</span>
          </div>
        </div>
      </div>

      {/* Right Column: Login Form */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 md:p-12 relative bg-background">
        
        {/* Mobile Header (Hidden on md+) */}
        <div className="md:hidden flex flex-col items-center mb-8 w-full">
          <div className="w-12 h-12 rounded-xl bg-primary text-white flex items-center justify-center shadow-md mb-3">
            <Shield className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">EvaluPro Engine</h1>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="w-full max-w-[420px]"
        >
          {/* Main Card */}
          <Card className="p-8 shadow-soft border-slate-200">
            
            <div className="mb-8">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                {step === 'LOGIN' ? 'Welcome back' : 'Two-Factor Authentication'}
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                {step === 'LOGIN' ? 'Sign in to access your portal' : `Enter the 6-digit OTP sent to ${emailOrId}`}
              </p>
            </div>

            <AnimatePresence mode="wait">
              {step === 'LOGIN' ? (
                <motion.div
                  key="step-login"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.2 }}
                >
                  {/* Role Tabs */}
                  <div className="flex p-1 bg-slate-100 rounded-lg border border-slate-200 mb-6">
                    <button
                      type="button"
                      onClick={() => { setRole('STUDENT'); setError(null); }}
                      className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-semibold rounded-md transition-all ${
                        role === 'STUDENT'
                          ? 'bg-white text-primary shadow-sm'
                          : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
                      }`}
                    >
                      <UserCheck className="w-4 h-4" />
                      Student
                    </button>
                    <button
                      type="button"
                      onClick={() => { setRole('ADMIN'); setError(null); }}
                      className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-semibold rounded-md transition-all ${
                        role === 'ADMIN'
                          ? 'bg-white text-primary shadow-sm'
                          : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
                      }`}
                    >
                      <ShieldCheck className="w-4 h-4" />
                      Admin
                    </button>
                  </div>

                  {error && (
                    <div className="mb-5 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 text-sm flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </div>
                  )}

                  <form onSubmit={handleInitiateLogin} className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-slate-700">
                        {role === 'STUDENT' ? 'Student ID or Email' : 'Administrator Email'}
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Mail className="h-4 w-4 text-slate-400" />
                        </div>
                        <input
                          type="text"
                          className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-secondary focus:border-transparent text-sm bg-white text-slate-900 transition-colors"
                          placeholder={role === 'STUDENT' ? 'student@evalupro.edu' : 'admin@evalupro.edu'}
                          value={emailOrId}
                          onChange={(e) => setEmailOrId(e.target.value)}
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-sm font-medium text-slate-700">Password</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Lock className="h-4 w-4 text-slate-400" />
                        </div>
                        <input
                          type="password"
                          className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-secondary focus:border-transparent text-sm bg-white text-slate-900 transition-colors"
                          placeholder="••••••••"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center">
                        <input
                          id="remember-me"
                          type="checkbox"
                          className="h-4 w-4 text-secondary focus:ring-secondary border-slate-300 rounded cursor-pointer"
                        />
                        <label htmlFor="remember-me" className="ml-2 block text-sm text-slate-600 cursor-pointer">
                          Remember me
                        </label>
                      </div>

                      <button
                        type="button"
                        onClick={() => setShowForgotModal(true)}
                        className="text-sm font-medium text-secondary hover:text-secondary/80"
                      >
                        Forgot Password?
                      </button>
                    </div>

                    <Button
                      type="submit"
                      className="w-full mt-4 bg-primary hover:bg-primary/90 text-white font-semibold py-2.5 rounded-lg shadow-sm transition-all flex items-center justify-center gap-2"
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <RefreshCw className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          Sign In
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </Button>
                  </form>

                  <div className="mt-6 pt-5 border-t border-slate-200">
                    <p className="text-sm text-center text-slate-500 mb-4">
                      Don't have an account? <Link href="/register" className="font-semibold text-secondary hover:underline">Request registration</Link>
                    </p>

                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={fillDemoStudent}
                        className="text-xs border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 py-2 rounded-md transition-colors flex items-center justify-center gap-1.5 font-medium"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        Demo Student
                      </button>
                      <button
                        type="button"
                        onClick={fillDemoAdmin}
                        className="text-xs border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 py-2 rounded-md transition-colors flex items-center justify-center gap-1.5 font-medium"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Demo Admin
                      </button>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="step-otp"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <button
                    type="button"
                    onClick={() => { setStep('LOGIN'); setError(null); }}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors mb-6 group"
                  >
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    Back to Login
                  </button>

                  {otpSuccessMsg && (
                    <div className="mb-5 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center gap-2 font-medium">
                      <CheckCircle2 className="w-5 h-5 shrink-0" />
                      <span>{otpSuccessMsg}</span>
                    </div>
                  )}

                  {error && (
                    <div className="mb-5 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 text-sm flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </div>
                  )}

                  {mockOtpHint && (
                    <div className="mb-5 p-3 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2 text-blue-700">
                        <Sparkles className="w-4 h-4" />
                        <div>
                          <span className="font-semibold block text-xs uppercase tracking-wide">Demo OTP Code</span>
                          <span className="font-mono font-bold text-lg">{mockOtpHint}</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={fillDemoOtp}
                        className="px-3 py-1.5 text-xs font-semibold bg-white text-secondary border border-secondary/30 rounded shadow-sm hover:bg-secondary hover:text-white transition-colors"
                      >
                        Auto-Fill
                      </button>
                    </div>
                  )}

                  <form onSubmit={handleVerifyOtpSubmit} className="space-y-6">
                    <div className="flex justify-between gap-2">
                      {otpDigits.map((digit, index) => (
                        <input
                          key={index}
                          ref={(el) => { otpInputRefs.current[index] = el; }}
                          type="text"
                          inputMode="numeric"
                          maxLength={1}
                          value={digit}
                          onChange={(e) => handleOtpDigitChange(index, e.target.value)}
                          onKeyDown={(e) => handleOtpKeyDown(index, e)}
                          onPaste={handleOtpPaste}
                          className={`w-10 h-12 sm:w-12 sm:h-14 text-center text-xl font-bold font-mono rounded-lg border transition-all outline-none ${
                            digit
                              ? 'border-secondary bg-white text-slate-900 ring-1 ring-secondary'
                              : 'border-slate-300 bg-slate-50 text-slate-900 focus:border-secondary focus:ring-1 focus:ring-secondary'
                          }`}
                        />
                      ))}
                    </div>

                    <Button
                      type="submit"
                      className="w-full bg-primary hover:bg-primary/90 text-white font-semibold py-2.5 rounded-lg shadow-sm transition-all"
                      disabled={otpDigits.some((d) => d === '') || isLoading}
                    >
                      {isLoading ? (
                        <RefreshCw className="w-5 h-5 animate-spin mx-auto" />
                      ) : (
                        'Verify & Proceed'
                      )}
                    </Button>
                  </form>

                  <div className="mt-6 text-center">
                    {canResend ? (
                      <button
                        type="button"
                        onClick={handleResendOtp}
                        disabled={isLoading}
                        className="text-sm font-medium text-secondary hover:text-secondary/80 transition-colors inline-flex items-center gap-1.5"
                      >
                        <RefreshCw className="w-4 h-4" />
                        Resend Code
                      </button>
                    ) : (
                      <p className="text-sm text-slate-500 font-medium">
                        Resend code in <span className="font-mono text-slate-700">{resendTimer}s</span>
                      </p>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </Card>
        </motion.div>
      </div>

      <Modal
        isOpen={showForgotModal}
        onClose={() => setShowForgotModal(false)}
        title="Password Recovery"
        description="Enter your registered email address to receive password reset instructions."
      >
        {forgotSuccess ? (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-700 text-sm text-center font-medium">
            A password reset link has been sent to your email.
          </div>
        ) : (
          <form onSubmit={handleForgotSubmit} className="space-y-4 pt-2">
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Registered Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  type="email"
                  className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-secondary focus:border-transparent text-sm bg-white text-slate-900"
                  placeholder="user@evalupro.edu"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="ghost" onClick={() => setShowForgotModal(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                Send Link
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
