'use client';

import React from 'react';
import { BarChart3, TrendingUp, Award, Users, BookOpen } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Progress } from '@/components/ui/Progress';

export default function AdminAnalyticsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-blue-400" />
          Analytics & Performance Intelligence
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Statistical distribution of student outcomes, AI accuracy telemetry, and exam difficulty curves.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card variant="default" className="p-6 border-slate-800 space-y-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Overall Pass Ratio
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-emerald-400">92.4%</span>
            <span className="text-xs text-emerald-500 font-mono font-bold">+2.1% this term</span>
          </div>
          <Progress value={92.4} color="emerald" size="md" />
        </Card>

        <Card variant="default" className="p-6 border-slate-800 space-y-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            AI Evaluation Agreement Rate
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-blue-400">96.8%</span>
            <span className="text-xs text-blue-400 font-mono font-bold">Admin approved</span>
          </div>
          <Progress value={96.8} color="blue" size="md" />
        </Card>

        <Card variant="default" className="p-6 border-slate-800 space-y-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Average Exam Completion Time
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-amber-400">38.2m</span>
            <span className="text-xs text-slate-400 font-mono">out of 45m</span>
          </div>
          <Progress value={85} color="amber" size="md" />
        </Card>
      </div>

      <Card variant="default" className="p-6 border-slate-800 space-y-4">
        <h2 className="text-base font-bold text-white">Subject-wise Mastery Analysis</h2>
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-xs text-slate-300 mb-1 font-mono">
              <span>Java & Object-Oriented Concepts</span>
              <span className="font-bold text-emerald-400">88.5% Avg Score</span>
            </div>
            <Progress value={88.5} color="emerald" size="md" />
          </div>

          <div>
            <div className="flex justify-between text-xs text-slate-300 mb-1 font-mono">
              <span>Spring Boot Microservices & API Gateway</span>
              <span className="font-bold text-blue-400">82.0% Avg Score</span>
            </div>
            <Progress value={82} color="blue" size="md" />
          </div>

          <div>
            <div className="flex justify-between text-xs text-slate-300 mb-1 font-mono">
              <span>Data Structures & Dynamic Programming</span>
              <span className="font-bold text-amber-400">74.6% Avg Score</span>
            </div>
            <Progress value={74.6} color="amber" size="md" />
          </div>
        </div>
      </Card>
    </div>
  );
}
