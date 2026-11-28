'use client';

import React, { useEffect, useState } from 'react';
import { Server, Activity, ShieldCheck, Cpu, RefreshCw, CheckCircle2, ArrowRight, Radio } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { adminApi } from '@/lib/api/adminApi';
import { ServiceHealth } from '@/lib/types';

export default function ServiceDiscoveryPage() {
  const [services, setServices] = useState<ServiceHealth[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadServices = async () => {
    setIsLoading(true);
    try {
      const data = await adminApi.getServicesHealth();
      setServices(data);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Server className="w-6 h-6 text-emerald-400" />
            Eureka Service Discovery & API Gateway Telemetry
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time health visualization of Spring Boot microservice instances, Eureka registry, and Gateway routing.
          </p>
        </div>

        <Button onClick={loadServices} variant="outline" size="sm" isLoading={isLoading}>
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Health Status</span>
        </Button>
      </div>

      {/* Architecture Flow Banner */}
      <Card variant="default" className="p-6 border-slate-800 space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-2">
          <Radio className="w-4 h-4 text-blue-400" />
          Architecture Security Topology
        </h2>
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono flex flex-wrap items-center justify-between gap-3 text-slate-300">
          <span className="px-3 py-1.5 rounded-lg bg-blue-600/20 text-blue-400 border border-blue-500/30 font-bold">
            Next.js Pure Frontend
          </span>
          <ArrowRight className="w-4 h-4 text-slate-600" />
          <span className="px-3 py-1.5 rounded-lg bg-purple-600/20 text-purple-400 border border-purple-500/30 font-bold">
            Spring API Gateway (:8080)
          </span>
          <ArrowRight className="w-4 h-4 text-slate-600" />
          <span className="px-3 py-1.5 rounded-lg bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 font-bold">
            Eureka Registry (:8761)
          </span>
          <ArrowRight className="w-4 h-4 text-slate-600" />
          <span className="px-3 py-1.5 rounded-lg bg-amber-600/20 text-amber-400 border border-amber-500/30 font-bold">
            Evaluation Service & Groq LLM
          </span>
        </div>
      </Card>

      {/* Services Grid */}
      {isLoading ? (
        <div className="p-12 text-center font-mono text-sm text-slate-400">Querying Eureka Registry telemetry...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((srv) => (
            <Card key={srv.serviceId} variant="default" className="p-6 space-y-4 border-slate-800">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <Badge status={srv.status} />
                  <h3 className="text-base font-bold text-white mt-2">{srv.name}</h3>
                  <span className="text-xs font-mono text-blue-400">{srv.serviceId}</span>
                </div>
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <Activity className="w-4 h-4" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 p-3 rounded-lg bg-slate-950 border border-slate-800 font-mono text-xs">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block">Port</span>
                  <span className="font-bold text-slate-200">:{srv.port}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block">Instances</span>
                  <span className="font-bold text-slate-200">{srv.instances} Active</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block">Latency</span>
                  <span className="font-bold text-emerald-400">{srv.latencyMs} ms</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block">Eureka</span>
                  <span className="font-bold text-blue-400">{srv.eurekaStatus}</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800 text-[11px] font-mono text-slate-400 flex items-center justify-between">
                <span>Gateway Route:</span>
                <code className="text-blue-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                  {srv.gatewayRoute}
                </code>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
