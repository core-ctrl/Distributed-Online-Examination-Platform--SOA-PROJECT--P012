'use client';

import React, { useEffect, useState } from 'react';
import { ClipboardList, ShieldCheck, Clock, User, ArrowRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { adminApi } from '@/lib/api/adminApi';
import { AuditLog } from '@/lib/types';
import { formatTimestamp } from '@/lib/utils';

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadLogs() {
      try {
        const data = await adminApi.getAuditLogs();
        setLogs(data);
      } finally {
        setIsLoading(false);
      }
    }
    loadLogs();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
          <ClipboardList className="w-6 h-6 text-purple-400" />
          Evaluation Audit Trail Logs
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Immutable audit records of all AI evaluations, instructor score overrides, and approval events.
        </p>
      </div>

      {isLoading ? (
        <div className="p-12 text-center font-mono text-sm text-slate-400">Loading audit log trail...</div>
      ) : logs.length === 0 ? (
        <Card variant="bordered" className="p-12 text-center text-slate-400">
          No audit log events recorded.
        </Card>
      ) : (
        <Card variant="default" className="p-0 border-slate-800 overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-mono uppercase text-[10px]">
                  <th className="p-4">Timestamp</th>
                  <th className="p-4">Admin Name</th>
                  <th className="p-4">Action Type</th>
                  <th className="p-4 text-center">Prev Marks</th>
                  <th className="p-4 text-center">New Marks</th>
                  <th className="p-4">Justification / Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 font-mono">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-900/60 transition-colors">
                    <td className="p-4 text-slate-400 text-[11px] whitespace-nowrap">
                      {formatTimestamp(log.timestamp)}
                    </td>
                    <td className="p-4 font-semibold text-slate-100 font-sans">
                      {log.adminName}
                    </td>
                    <td className="p-4">
                      <Badge variant="info">{log.action.replace(/_/g, ' ')}</Badge>
                    </td>
                    <td className="p-4 text-center text-amber-400 font-bold">
                      {log.previousMarks !== undefined ? `${log.previousMarks} Marks` : 'N/A'}
                    </td>
                    <td className="p-4 text-center text-emerald-400 font-bold">
                      {log.newMarks} Marks
                    </td>
                    <td className="p-4 text-slate-300 font-sans max-w-xs truncate">
                      {log.notes || 'Evaluation action processed.'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
