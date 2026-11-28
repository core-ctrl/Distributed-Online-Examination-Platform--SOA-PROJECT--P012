'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield,
  User,
  Mail,
  Lock,
  Building2,
  Calendar,
  Layers,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import Link from 'next/link';

export default function RegisterPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    fullName: '',
    collegeId: '',
    collegeEmail: '',
    department: '',
    year: '',
    section: '',
    password: '',
    confirmPassword: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsLoading(true);

    try {
      // Mocking API call to registration endpoint
      await new Promise((resolve) => setTimeout(resolve, 1500));
      
      setSuccess(true);
      setTimeout(() => {
        router.push('/');
      }, 4000);
    } catch (err: any) {
      setError('Failed to submit registration request. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col justify-center items-center py-10 px-4">
      <div className="w-full max-w-3xl">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-primary text-white flex items-center justify-center shadow-lg">
              <Shield className="w-7 h-7" />
            </div>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Student Registration</h1>
          <p className="text-slate-500 mt-2">
            Submit your details to request access to the EvaluPro Examination Engine.
          </p>
        </div>

        <Card className="p-8 shadow-soft border-slate-200">
          <AnimatePresence mode="wait">
            {success ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-12"
              >
                <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900 mb-3">Request Submitted</h2>
                <p className="text-slate-600 max-w-md mx-auto mb-8">
                  Your registration request has been successfully submitted. Your account will be activated after an administrator approves your details.
                </p>
                <Link href="/" className="text-secondary font-semibold hover:underline flex items-center justify-center gap-2">
                  <ArrowLeft className="w-4 h-4" />
                  Return to Login
                </Link>
              </motion.div>
            ) : (
              <motion.div
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {error && (
                  <div className="mb-6 p-4 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 text-sm flex items-start gap-2">
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleRegister} className="space-y-6">
                  {/* Section 1: Personal */}
                  <div>
                    <h3 className="text-lg font-semibold text-slate-800 border-b border-slate-200 pb-2 mb-4">
                      Personal Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input
                        label="Full Name"
                        name="fullName"
                        placeholder="John Doe"
                        icon={<User className="w-4 h-4 text-slate-400" />}
                        value={formData.fullName}
                        onChange={handleChange}
                        required
                      />
                      <Input
                        label="College ID (Roll No.)"
                        name="collegeId"
                        placeholder="STU-2026-8819"
                        icon={<User className="w-4 h-4 text-slate-400" />}
                        value={formData.collegeId}
                        onChange={handleChange}
                        required
                      />
                      <Input
                        label="College Email"
                        name="collegeEmail"
                        type="email"
                        placeholder="john.doe@college.edu"
                        icon={<Mail className="w-4 h-4 text-slate-400" />}
                        value={formData.collegeEmail}
                        onChange={handleChange}
                        required
                        className="md:col-span-2"
                      />
                    </div>
                  </div>

                  {/* Section 2: Academic */}
                  <div>
                    <h3 className="text-lg font-semibold text-slate-800 border-b border-slate-200 pb-2 mb-4">
                      Academic Details
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Input
                        label="Department"
                        name="department"
                        placeholder="Computer Science"
                        icon={<Building2 className="w-4 h-4 text-slate-400" />}
                        value={formData.department}
                        onChange={handleChange}
                        required
                      />
                      <Input
                        label="Year"
                        name="year"
                        placeholder="e.g. 3rd Year"
                        icon={<Calendar className="w-4 h-4 text-slate-400" />}
                        value={formData.year}
                        onChange={handleChange}
                        required
                      />
                      <Input
                        label="Section"
                        name="section"
                        placeholder="e.g. A"
                        icon={<Layers className="w-4 h-4 text-slate-400" />}
                        value={formData.section}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  {/* Section 3: Credentials */}
                  <div>
                    <h3 className="text-lg font-semibold text-slate-800 border-b border-slate-200 pb-2 mb-4">
                      Account Credentials
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input
                        label="Password"
                        name="password"
                        type="password"
                        placeholder="••••••••"
                        icon={<Lock className="w-4 h-4 text-slate-400" />}
                        value={formData.password}
                        onChange={handleChange}
                        required
                      />
                      <Input
                        label="Confirm Password"
                        name="confirmPassword"
                        type="password"
                        placeholder="••••••••"
                        icon={<Lock className="w-4 h-4 text-slate-400" />}
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="pt-4 flex flex-col md:flex-row items-center justify-between gap-4 border-t border-slate-200 mt-6">
                    <Link href="/" className="text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors">
                      Cancel & Return to Login
                    </Link>
                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      className="w-full md:w-auto min-w-[200px]"
                      isLoading={isLoading}
                    >
                      {isLoading ? 'Submitting...' : 'Send Registration Request'}
                    </Button>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      </div>
    </div>
  );
}
