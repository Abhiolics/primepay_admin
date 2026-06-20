'use client';

import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';
import { 
  LayoutDashboard, 
  Users, 
  ArrowUpCircle, 
  ArrowDownCircle, 
  Activity, 
  Gem, 
  ClipboardList, 
  Settings, 
  LogOut,
  Sparkles,
  ChevronRight,
  Share2,
  Wallet
} from 'lucide-react';

interface SidebarProps extends React.HTMLAttributes<HTMLDivElement> {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Sidebar({ className, activeTab, setActiveTab }: SidebarProps) {
  const { logout, setSandboxMode } = useAuth();

  const menuItems = [
    {
      title: 'Dashboard',
      key: 'dashboard',
      icon: LayoutDashboard,
    },
    {
      title: 'Users & Wallet',
      key: 'users',
      icon: Users,
    },
    {
      title: 'Deposits Review',
      key: 'deposits',
      icon: ArrowUpCircle,
    },
    {
      title: 'Withdrawals Review',
      key: 'withdrawals',
      icon: ArrowDownCircle,
    },
    {
      title: 'Subscription Plans',
      key: 'plans',
      icon: Gem,
    },
    {
      title: 'Tasks & Proofs',
      key: 'tasks',
      icon: ClipboardList,
    },
    {
      title: 'Gift Codes',
      key: 'gift-codes',
      icon: Activity,
    },
    {
      title: 'Referrals Audit',
      key: 'referrals',
      icon: Share2,
    },
    {
      title: 'UPI Directory',
      key: 'upi-directory',
      icon: Wallet,
    },
    {
      title: 'System Settings',
      key: 'settings',
      icon: Settings,
    },
  ];

  return (
    <aside className={cn("fixed inset-y-0 left-0 z-20 flex w-64 flex-col border-r border-slate-800 bg-slate-900/60 backdrop-blur-xl transition-all duration-300", className)}>
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between px-6 border-b border-slate-800">
        <button onClick={() => setActiveTab('dashboard')} className="flex items-center gap-2 cursor-pointer bg-transparent border-none p-0 text-left">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-[0_0_15px_rgba(99,102,241,0.5)]">
            <Sparkles className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold tracking-tight text-white">MDPay Admin</span>
        </button>
      </div>

      {/* Nav List */}
      <nav className="flex-1 space-y-1.5 px-4 py-6 overflow-y-auto custom-scrollbar">
        {menuItems.map((item) => {
          const isActive = activeTab === item.key;
          return (
            <button
              key={item.key}
              onClick={() => setActiveTab(item.key)}
              className={cn(
                "w-full group flex items-center justify-between rounded-lg px-4 py-2.5 text-sm font-medium transition-all duration-200 cursor-pointer border-none text-left",
                isActive 
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10" 
                  : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
              )}
            >
              <div className="flex items-center gap-3">
                <item.icon className={cn("h-4.5 w-4.5 shrink-0 transition-transform duration-200 group-hover:scale-110", isActive ? "text-white" : "text-slate-500 group-hover:text-slate-300")} />
                <span>{item.title}</span>
              </div>
              <ChevronRight className={cn("h-4 w-4 shrink-0 transition-transform duration-200 opacity-0 group-hover:opacity-100", isActive ? "opacity-100 rotate-90 text-white" : "text-slate-500")} />
            </button>
          );
        })}
      </nav>

      {/* Footer / Utility actions */}
      <div className="border-t border-slate-800 p-4 space-y-2">
        <button
          onClick={() => setSandboxMode(true)}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-500/10 px-4 py-2.5 text-sm font-semibold text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 hover:text-emerald-300 transition-all duration-200 cursor-pointer"
        >
          <Sparkles className="h-4 w-4" />
          User Sandbox Mode
        </button>

        <button
          onClick={logout}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-800/40 px-4 py-2.5 text-sm font-medium text-slate-400 border border-slate-800/50 hover:bg-rose-500/10 hover:text-rose-400 hover:border-rose-500/20 transition-all duration-200 cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
