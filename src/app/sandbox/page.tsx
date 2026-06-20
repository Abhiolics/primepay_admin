'use client';

import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  planApi, 
  depositApi, 
  withdrawalApi, 
  taskApi, 
  walletApi, 
  publicApi,
  upiApi,
  referralApi
} from '@/lib/api';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Loader2, 
  Sparkles, 
  ArrowLeftRight, 
  ArrowUpRight, 
  ArrowDownLeft, 
  ClipboardCheck, 
  Wallet,
  Coins,
  Gem,
  Building,
  Upload,
  Calendar,
  Layers,
  PhoneCall,
  Share2,
  Trash2,
  Edit,
  Plus,
  RefreshCw,
  Copy,
  Users
} from 'lucide-react';
import { toast } from 'sonner';

export default function SandboxPage() {
  const { user, setSandboxMode, refreshUser } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('deposit');

  // Forms states
  // Deposit form
  const [selectedPlanId, setSelectedPlanId] = useState('');
  const [depositAmount, setDepositAmount] = useState('');
  const [txnRef, setTxnRef] = useState('');
  const [proofFile, setProofFile] = useState<File | null>(null);

  // Withdrawal form
  const [withdrawAmount, setWithdrawAmount] = useState('5');
  const [wHolderName, setWHolderName] = useState('Sandeep Gupta');
  const [wBankName, setWBankName] = useState('State Bank of India');
  const [wNumber, setWNumber] = useState('123456789012');
  const [wIfsc, setWIfsc] = useState('SBIN0001234');
  const [wUpi, setWUpi] = useState('sandeep@upi');

  // Task submit state
  const [selectedTaskId, setSelectedTaskId] = useState('');
  const [taskProofFile, setTaskProofFile] = useState<File | null>(null);

  // UPI Form state
  const [upiId, setUpiId] = useState('');
  const [accountHolderName, setAccountHolderName] = useState('');
  const [isPrimary, setIsPrimary] = useState(false);
  const [selectedUpi, setSelectedUpi] = useState<any>(null);
  const [isUpiFormOpen, setIsUpiFormOpen] = useState(false);

  const [mounted, setMounted] = useState(false);
  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Queries
  const { data: walletRes } = useQuery({
    queryKey: ['user', 'wallet'],
    queryFn: () => walletApi.getWallet(),
    enabled: mounted && !!user,
  });

  const { data: plansRes } = useQuery({
    queryKey: ['admin', 'plans'], // Reuses the plans query key
    queryFn: () => planApi.getPlansAdmin(),
    enabled: mounted,
  });

  const { data: paymentRes } = useQuery({
    queryKey: ['public', 'payment-methods'],
    queryFn: () => publicApi.getPaymentMethods(),
    enabled: mounted,
  });

  const { data: userDepositsRes } = useQuery({
    queryKey: ['user', 'deposits'],
    queryFn: () => depositApi.getUserDeposits(),
    enabled: mounted && !!user,
  });

  const { data: userWithdrawalsRes } = useQuery({
    queryKey: ['user', 'withdrawals'],
    queryFn: () => withdrawalApi.getUserWithdrawals(),
    enabled: mounted && !!user,
  });

  const { data: userTasksRes } = useQuery({
    queryKey: ['user', 'tasks'],
    queryFn: () => taskApi.userGetTasks(),
    enabled: mounted && !!user,
  });

  const { data: userSubmissionsRes } = useQuery({
    queryKey: ['user', 'submissions'],
    queryFn: () => taskApi.userGetSubmissions(),
    enabled: mounted && !!user,
  });

  const { data: userUpisRes, refetch: refetchUserUpis } = useQuery({
    queryKey: ['user', 'upis'],
    queryFn: () => upiApi.getMyUpi(),
    enabled: mounted && !!user,
  });

  const { data: teamRes, refetch: refetchTeam } = useQuery({
    queryKey: ['user', 'team'],
    queryFn: () => referralApi.getMyTeam(),
    enabled: mounted && !!user,
  });

  const { data: referralStatsRes, refetch: refetchStats } = useQuery({
    queryKey: ['user', 'referral-stats'],
    queryFn: () => referralApi.getStats(),
    enabled: mounted && !!user,
  });

  const { data: myCommissionsRes, refetch: refetchMyCommissions } = useQuery({
    queryKey: ['user', 'my-commissions'],
    queryFn: () => referralApi.getCommissions(),
    enabled: mounted && !!user,
  });

  // Helper to extract list from response
  const extractList = (res: any, fallback: any[] = []) => {
    if (!res) return fallback;
    const rData = res.data?.data;
    if (Array.isArray(rData)) return rData;
    if (rData && typeof rData === 'object') {
      for (const key of Object.keys(rData)) {
        if (Array.isArray((rData as any)[key])) return (rData as any)[key];
      }
    }
    const responseData = res.data;
    if (Array.isArray(responseData)) return responseData;
    if (responseData && typeof responseData === 'object') {
      for (const key of Object.keys(responseData)) {
        if (Array.isArray((responseData as any)[key])) return (responseData as any)[key];
      }
    }
    return fallback;
  };

  const wallet = walletRes?.data?.data || walletRes?.data || { balance: 0 };
  const plans = extractList(plansRes);
  const paymentMethods = paymentRes?.data?.data || paymentRes?.data || {
    qrCode: { enabled: true, imageUrl: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&q=80&w=400' },
    bankAccount: { enabled: true, accountHolder: 'Sandeep Gupta', bankName: 'State Bank of India', accountNumber: '123456789012', ifscCode: 'SBIN0001234', upiId: 'sandeep@upi' }
  };
  
  const userDeposits = extractList(userDepositsRes);
  const userWithdrawals = extractList(userWithdrawalsRes);
  const userTasks = extractList(userTasksRes);
  const userSubmissions = extractList(userSubmissionsRes);
  const userUpis = extractList(userUpisRes);
  const team = extractList(teamRes);
  const myCommissions = extractList(myCommissionsRes);

  const refStats = referralStatsRes?.data?.data || referralStatsRes?.data || {
    referralCode: user?.referralCode || 'N/A',
    totalEarnings: 0,
    totalReferrals: 0,
    level1Count: 0,
    level2Count: 0,
    level3Count: 0
  };

  // Mutations
  // Create Deposit Mutation
  const createDepositMutation = useMutation({
    mutationFn: (formData: FormData) => depositApi.userCreateDeposit(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user', 'deposits'] });
      toast.success('Deposit proof uploaded successfully. Awaiting Admin verification.');
      setSelectedPlanId('');
      setDepositAmount('');
      setTxnRef('');
      setProofFile(null);
    },
    onError: (err: any) => toast.error(err.message || 'Deposit submission failed')
  });

  // Create Withdrawal Mutation
  const createWithdrawalMutation = useMutation({
    mutationFn: (data: any) => withdrawalApi.userCreateWithdrawal(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user', 'withdrawals'] });
      refreshUser();
      toast.success('Withdrawal request submitted successfully. Awaiting Admin payout.');
      setWithdrawAmount('');
    },
    onError: (err: any) => toast.error(err.message || 'Withdrawal submission failed')
  });

  // Submit Task Mutation
  const submitTaskMutation = useMutation({
    mutationFn: ({ id, formData }: { id: string; formData: FormData }) => 
      taskApi.userSubmitTask(id, formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user', 'submissions'] });
      toast.success('Task proof submitted successfully. Awaiting Admin audit.');
      setSelectedTaskId('');
      setTaskProofFile(null);
    },
    onError: (err: any) => toast.error(err.message || 'Task submission failed')
  });

  // UPI Mutations
  const createUpiMutation = useMutation({
    mutationFn: (data: { upiId: string; accountHolderName: string; isPrimary: boolean }) => upiApi.createUpi(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user', 'upis'] });
      toast.success('UPI account added successfully');
      resetUpiForm();
    },
    onError: (err: any) => toast.error(err.message || 'Failed to create UPI')
  });

  const updateUpiMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => upiApi.updateUpi(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user', 'upis'] });
      toast.success('UPI account updated successfully');
      resetUpiForm();
    },
    onError: (err: any) => toast.error(err.message || 'Failed to update UPI')
  });

  const deleteUpiMutation = useMutation({
    mutationFn: (id: string) => upiApi.deleteUpi(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user', 'upis'] });
      toast.success('UPI account deleted successfully');
    },
    onError: (err: any) => toast.error(err.message || 'Failed to delete UPI')
  });

  const resetUpiForm = () => {
    setUpiId('');
    setAccountHolderName('');
    setIsPrimary(false);
    setSelectedUpi(null);
    setIsUpiFormOpen(false);
  };

  const handleUpiSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!upiId || !accountHolderName) {
      toast.error('UPI ID and Account Holder Name are required');
      return;
    }
    const payload = { upiId: upiId.trim(), accountHolderName: accountHolderName.trim(), isPrimary };
    if (selectedUpi) {
      updateUpiMutation.mutate({ id: selectedUpi._id || selectedUpi.id, data: payload });
    } else {
      createUpiMutation.mutate(payload);
    }
  };

  const handleEditUpi = (upi: any) => {
    setSelectedUpi(upi);
    setUpiId(upi.upiId);
    setAccountHolderName(upi.accountHolderName);
    setIsPrimary(upi.isPrimary);
    setIsUpiFormOpen(true);
  };

  const handleDepositSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!depositAmount || !txnRef || !proofFile) {
      toast.error('Please fill in all deposit fields and upload receipt proof');
      return;
    }

    const formData = new FormData();
    formData.append('planId', selectedPlanId);
    formData.append('transactionRef', txnRef.trim());
    formData.append('amount', depositAmount);
    formData.append('paymentProof', proofFile);

    createDepositMutation.mutate(formData);
  };

  const handleWithdrawalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!withdrawAmount || !wHolderName || !wNumber || !wIfsc) {
      toast.error('Please fill in required banking details');
      return;
    }

    const payload = {
      amount: parseFloat(withdrawAmount),
      bankDetails: {
        accountHolderName: wHolderName,
        bankName: wBankName || 'State Bank of India',
        accountNumber: wNumber,
        ifscCode: wIfsc,
        upiId: wUpi
      }
    };

    createWithdrawalMutation.mutate(payload);
  };

  const handleTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTaskId || !taskProofFile) {
      toast.error('Select a task and upload proof of completion');
      return;
    }

    const formData = new FormData();
    formData.append('proof', taskProofFile);

    submitTaskMutation.mutate({ id: selectedTaskId, formData });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge className="bg-amber-500/10 text-amber-400 border border-amber-500/20">Pending</Badge>;
      case 'approved':
        return <Badge className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Approved</Badge>;
      case 'rejected':
        return <Badge className="bg-rose-500/10 text-rose-450 border border-rose-500/20">Rejected</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  if (!mounted) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-slate-950 text-white gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
        <p className="text-sm text-slate-400">Loading Sandbox Environments...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">

      {/* Sandbox Header */}
      <header className="flex h-16 items-center justify-between border-b border-slate-800 bg-slate-900/60 px-8 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.15)]">
            <Sparkles className="h-5 w-5 animate-pulse" />
          </div>
          <div className="text-left">
            <h1 className="text-sm font-extrabold tracking-tight text-white">MDPay User Simulator</h1>
            <p className="text-[10px] text-emerald-400 font-medium">Developer & QA Payout Audit Environment</p>
          </div>
        </div>

        <Button 
          onClick={() => setSandboxMode(false)}
          variant="outline"
          className="border-slate-800 bg-slate-950 text-slate-350 hover:bg-slate-850 hover:text-white text-xs gap-1.5"
        >
          <ArrowLeftRight className="h-4 w-4" />
          Admin Control Center
        </Button>
      </header>

      {/* Content body */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-10 space-y-8">
        
        {/* User profile details header */}
        <div className="grid gap-6 md:grid-cols-3">
          <Card className="border-slate-800 bg-slate-900/40 backdrop-blur-xl md:col-span-2">
            <CardHeader className="pb-3">
              <CardTitle className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Tester Profile</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 block">Full Name:</span>
                <span className="text-sm font-bold text-slate-200">{user?.fullName || 'Sandbox Tester'}</span>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 block">Email Address:</span>
                <span className="text-sm font-bold text-slate-200">{user?.email || 'test@mdpay.info'}</span>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 block">Account Status:</span>
                <Badge variant="outline" className="bg-emerald-500/10 text-emerald-450 border-emerald-500/20 text-[10px] py-0 px-2 mt-0.5 font-semibold">
                  Verified Active
                </Badge>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 block">System Role:</span>
                <span className="text-xs font-semibold text-slate-400 capitalize">{user?.role || 'user'}</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-800 bg-slate-900/40 backdrop-blur-xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Wallet Balance</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center py-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-2 shadow-inner">
                <Wallet className="h-5.5 w-5.5" />
              </div>
              <span className="text-3xl font-extrabold text-white">₹{(wallet.balance ?? 0).toLocaleString('en-IN')}</span>
              <span className="text-[10px] text-indigo-400 mt-1.5 flex items-center gap-1.5 font-medium"><Coins className="h-3.5 w-3.5" /> Real-time ledger credit</span>
            </CardContent>
          </Card>
        </div>

        {/* Tab Actions */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="border-slate-800 bg-slate-900 text-slate-400 w-full md:w-auto">
            <TabsTrigger value="deposit" className="data-[state=active]:bg-indigo-650 data-[state=active]:text-white flex items-center gap-1.5"><ArrowUpRight className="h-4 w-4" /> Deposit Inflow</TabsTrigger>
            <TabsTrigger value="tasks" className="data-[state=active]:bg-indigo-650 data-[state=active]:text-white flex items-center gap-1.5"><ClipboardCheck className="h-4 w-4" /> Earn Rewards (Tasks)</TabsTrigger>
            <TabsTrigger value="withdraw" className="data-[state=active]:bg-indigo-650 data-[state=active]:text-white flex items-center gap-1.5"><ArrowDownLeft className="h-4 w-4" /> Request Payout</TabsTrigger>
            <TabsTrigger value="upi" className="data-[state=active]:bg-indigo-650 data-[state=active]:text-white flex items-center gap-1.5"><Wallet className="h-4 w-4" /> UPI Wallet</TabsTrigger>
            <TabsTrigger value="referrals" className="data-[state=active]:bg-indigo-650 data-[state=active]:text-white flex items-center gap-1.5"><Share2 className="h-4 w-4" /> My Referrals</TabsTrigger>
          </TabsList>

          {/* Deposit tab */}
          <TabsContent value="deposit" className="mt-6 space-y-6">
            <div className="grid gap-6 md:grid-cols-3">
              <Card className="border-slate-800 bg-slate-900/40 backdrop-blur-xl md:col-span-2">
                <form onSubmit={handleDepositSubmit}>
                  <CardHeader>
                    <CardTitle className="text-base font-bold text-white flex items-center gap-2">
                      <ArrowUpRight className="h-5 w-5 text-emerald-400" />
                      Simulate Deposit Claim
                    </CardTitle>
                    <CardDescription className="text-slate-500 text-xs">
                      Submit proof of payment. Switch back to Admin view to review and approve this claim.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label>Select Subscription Plan to Buy</Label>
                        <select
                          value={selectedPlanId}
                          onChange={(e) => {
                            setSelectedPlanId(e.target.value);
                            const selected = plans.find((p: any) => (p._id || p.id) === e.target.value);
                            if (selected) setDepositAmount(selected.amount.toString());
                          }}
                          className="w-full rounded-md border border-slate-850 bg-slate-950 text-white px-3 py-2 text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
                        >
                          <option value="">No Plan (Custom Deposit)</option>
                          {plans.map((plan: any) => (
                            <option key={plan._id || plan.id} value={plan._id || plan.id}>
                              {plan.name} - ₹{plan.amount}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="depAmount">Deposit Amount (₹)</Label>
                        <Input
                          id="depAmount"
                          type="number"
                          placeholder="4000"
                          value={depositAmount}
                          onChange={(e) => setDepositAmount(e.target.value)}
                          className="border-slate-850 bg-slate-950 text-white text-xs"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label htmlFor="refCode">Transaction Reference ID (e.g. UTR / IMPS)</Label>
                        <Input
                          id="refCode"
                          placeholder="TXN998877665"
                          value={txnRef}
                          onChange={(e) => setTxnRef(e.target.value)}
                          className="border-slate-850 bg-slate-950 text-white text-xs font-mono"
                          required
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label>Upload Receipt Screenshot (Select Local Image)</Label>
                        <div className="relative flex items-center justify-center border border-dashed border-slate-800 bg-slate-950 rounded-lg p-4 cursor-pointer hover:bg-slate-900/40 transition-colors h-10">
                          <input 
                            type="file" 
                            accept="image/*"
                            onChange={(e) => {
                              if (e.target.files && e.target.files[0]) {
                                setProofFile(e.target.files[0]);
                              }
                            }}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                          />
                          <span className="text-[11px] text-slate-500 flex items-center gap-1">
                            <Upload className="h-3.5 w-3.5" />
                            {proofFile ? proofFile.name : 'Choose receipt image'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="border-t border-slate-850/60 pt-4">
                    <Button
                      type="submit"
                      disabled={createDepositMutation.isPending}
                      className="bg-emerald-650 hover:bg-emerald-550 text-white font-semibold text-xs ml-auto"
                    >
                      {createDepositMutation.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Submit Proof'}
                    </Button>
                  </CardFooter>
                </form>
              </Card>

              {/* Show merchant payout info details */}
              <Card className="border-slate-800 bg-slate-900/40 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="text-sm font-bold text-slate-350">Deposit Transfer Accounts</CardTitle>
                  <CardDescription className="text-[10px] text-slate-500">Copy credentials to make transfers</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-xs">
                  {paymentMethods.bankAccount?.enabled && (
                    <div className="rounded-lg bg-slate-950/50 border border-slate-850/80 p-3.5 space-y-2">
                      <div className="flex items-center gap-1.5 border-b border-slate-900 pb-1 text-xs text-indigo-400 font-semibold">
                        <Building className="h-4 w-4" /> Bank Account
                      </div>
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-500">Holder:</span>
                        <span className="text-slate-200 font-medium">{paymentMethods.bankAccount.accountHolder}</span>
                      </div>
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-500">Bank:</span>
                        <span className="text-slate-200 font-medium">{paymentMethods.bankAccount.bankName}</span>
                      </div>
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-500">Number:</span>
                        <span className="text-slate-200 font-mono font-medium">{paymentMethods.bankAccount.accountNumber}</span>
                      </div>
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-500">IFSC:</span>
                        <span className="text-slate-200 font-mono font-medium">{paymentMethods.bankAccount.ifscCode}</span>
                      </div>
                    </div>
                  )}

                  {paymentMethods.qrCode?.enabled && (
                    <div className="rounded-lg bg-slate-950/50 border border-slate-850/80 p-3 flex flex-col items-center justify-center gap-2">
                      <div className="flex items-center gap-1 text-xs text-indigo-400 font-semibold">
                        <Coins className="h-4 w-4" /> Merchant UPI VPA
                      </div>
                      <span className="font-mono text-[11px] text-slate-300">{paymentMethods.bankAccount?.upiId || 'sandeep@upi'}</span>
                      {paymentMethods.qrCode?.imageUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img 
                          src={paymentMethods.qrCode.imageUrl} 
                          alt="Merchant QR Pay" 
                          className="h-24 w-24 object-contain rounded-lg mt-1 border border-slate-850 bg-white p-1" 
                        />
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Deposits Log */}
            <Card className="border-slate-800 bg-slate-900/40 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-sm font-bold text-slate-350">My Deposits History</CardTitle>
              </CardHeader>
              <CardContent className="p-0 max-h-60 overflow-y-auto custom-scrollbar">
                {userDeposits.length === 0 ? (
                  <div className="py-12 text-center text-slate-500 text-xs italic">
                    No deposits submitted.
                  </div>
                ) : (
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-850 bg-slate-950/45 text-slate-400 font-medium">
                        <th className="p-3">Reference ID</th>
                        <th className="p-3">Amount</th>
                        <th className="p-3">Status</th>
                        <th className="p-3 text-right">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {userDeposits.map((d: any) => (
                        <tr key={d._id || d.id} className="border-b border-slate-850 hover:bg-slate-900/10">
                          <td className="p-3 font-mono">{d.transactionRef}</td>
                          <td className="p-3 font-bold text-white">₹{d.amount}</td>
                          <td className="p-3">{getStatusBadge(d.status)}</td>
                          <td className="p-3 text-right text-slate-500">
                            {d.createdAt ? new Date(d.createdAt).toLocaleDateString() : 'Just now'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tasks tab */}
          <TabsContent value="tasks" className="mt-6 space-y-6">
            <div className="grid gap-6 md:grid-cols-3">
              <Card className="border-slate-800 bg-slate-900/40 backdrop-blur-xl md:col-span-2">
                <form onSubmit={handleTaskSubmit}>
                  <CardHeader>
                    <CardTitle className="text-base font-bold text-white flex items-center gap-2">
                      <ClipboardCheck className="h-5 w-5 text-indigo-400" />
                      Submit Task proof claim
                    </CardTitle>
                    <CardDescription className="text-slate-500 text-xs">
                      Submit screen proof for rewards. Verify approvals under Admin&apos;s Tasks & Audits tab.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label>Select Active Task</Label>
                        <select
                          value={selectedTaskId}
                          onChange={(e) => setSelectedTaskId(e.target.value)}
                          className="w-full rounded-md border border-slate-850 bg-slate-950 text-white px-3 py-2 text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
                          required
                        >
                          <option value="">Choose task template</option>
                          {userTasks.map((t: any) => (
                            <option key={t._id || t.id} value={t._id || t.id}>
                              {t.title} (+₹{t.rewardAmount})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <Label>Upload Proof Screenshot</Label>
                        <div className="relative flex items-center justify-center border border-dashed border-slate-800 bg-slate-950 rounded-lg p-4 cursor-pointer hover:bg-slate-900/40 transition-colors h-10">
                          <input 
                            type="file" 
                            accept="image/*"
                            onChange={(e) => {
                              if (e.target.files && e.target.files[0]) {
                                setTaskProofFile(e.target.files[0]);
                              }
                            }}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                          />
                          <span className="text-[11px] text-slate-500 flex items-center gap-1">
                            <Upload className="h-3.5 w-3.5" />
                            {taskProofFile ? taskProofFile.name : 'Choose proof image'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="border-t border-slate-850/60 pt-4">
                    <Button
                      type="submit"
                      disabled={submitTaskMutation.isPending}
                      className="bg-indigo-650 hover:bg-indigo-550 text-white font-semibold text-xs ml-auto"
                    >
                      {submitTaskMutation.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Claim Reward'}
                    </Button>
                  </CardFooter>
                </form>
              </Card>

              {/* Tasks instruction panel */}
              <Card className="border-slate-800 bg-slate-900/40 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="text-sm font-bold text-slate-350">Selected Task Details</CardTitle>
                </CardHeader>
                <CardContent className="text-xs space-y-3.5">
                  {selectedTaskId ? (
                    (() => {
                      const t = userTasks.find((x: any) => (x._id || x.id) === selectedTaskId);
                      if (!t) return null;
                      return (
                        <div className="space-y-3">
                          <div className="rounded-lg bg-slate-950/50 border border-slate-850/80 p-3.5">
                            <h4 className="font-bold text-slate-200">{t.title}</h4>
                            <p className="text-[11px] text-slate-500 mt-1">{t.description}</p>
                          </div>
                          <div className="flex justify-between items-center bg-indigo-500/5 px-3 py-2 rounded-lg border border-indigo-500/15">
                            <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">Reward</span>
                            <span className="font-extrabold text-white text-sm">₹{t.rewardAmount}</span>
                          </div>
                        </div>
                      );
                    })()
                  ) : (
                    <span className="text-slate-650 text-xs italic text-center block py-8">Select a task on the left to review instructions</span>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Submissions claims Log */}
            <Card className="border-slate-800 bg-slate-900/40 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-sm font-bold text-slate-350">My Claims Log</CardTitle>
              </CardHeader>
              <CardContent className="p-0 max-h-60 overflow-y-auto custom-scrollbar">
                {userSubmissions.length === 0 ? (
                  <div className="py-12 text-center text-slate-500 text-xs italic">
                    No task submissions audited or pending.
                  </div>
                ) : (
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-850 bg-slate-950/45 text-slate-400 font-medium">
                        <th className="p-3">Task Title</th>
                        <th className="p-3">Reward</th>
                        <th className="p-3">Status</th>
                        <th className="p-3 text-right">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {userSubmissions.map((s: any) => (
                        <tr key={s._id || s.id} className="border-b border-slate-850 hover:bg-slate-900/10">
                          <td className="p-3 font-semibold text-slate-200">{s.taskId?.title || 'Micro-Task'}</td>
                          <td className="p-3 font-bold text-emerald-400">₹{s.taskId?.rewardAmount || 0}</td>
                          <td className="p-3">{getStatusBadge(s.status)}</td>
                          <td className="p-3 text-right text-slate-500">
                            {s.createdAt ? new Date(s.createdAt).toLocaleDateString() : 'Just now'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Withdraw tab */}
          <TabsContent value="withdraw" className="mt-6 space-y-6">
            <div className="grid gap-6 md:grid-cols-3">
              <Card className="border-slate-800 bg-slate-900/40 backdrop-blur-xl md:col-span-2">
                <form onSubmit={handleWithdrawalSubmit}>
                  <CardHeader>
                    <CardTitle className="text-base font-bold text-white flex items-center gap-2">
                      <ArrowDownLeft className="h-5 w-5 text-rose-455" />
                      Request Cash Payout
                    </CardTitle>
                    <CardDescription className="text-slate-500 text-xs">
                      Withdraw funds from your balance. Approved settlements will trigger immediately.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label htmlFor="wAmount">Withdrawal Amount (₹)</Label>
                        <Input
                          id="wAmount"
                          type="number"
                          placeholder="1000"
                          value={withdrawAmount}
                          onChange={(e) => setWithdrawAmount(e.target.value)}
                          className="border-slate-850 bg-slate-950 text-white text-xs"
                          required
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="wHolder">Account Holder Name</Label>
                        <Input
                          id="wHolder"
                          placeholder="Sandeep Gupta"
                          value={wHolderName}
                          onChange={(e) => setWHolderName(e.target.value)}
                          className="border-slate-850 bg-slate-950 text-white text-xs"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-3">
                      <div className="space-y-1.5">
                        <Label htmlFor="wBank">Bank Name</Label>
                        <Input
                          id="wBank"
                          placeholder="HDFC Bank"
                          value={wBankName}
                          onChange={(e) => setWBankName(e.target.value)}
                          className="border-slate-850 bg-slate-950 text-white text-xs"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="wNum">Account Number</Label>
                        <Input
                          id="wNum"
                          placeholder="987654321098"
                          value={wNumber}
                          onChange={(e) => setWNumber(e.target.value)}
                          className="border-slate-850 bg-slate-950 text-white text-xs"
                          required
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="wIfsc">IFSC Swift Code</Label>
                        <Input
                          id="wIfsc"
                          placeholder="HDFC0000123"
                          value={wIfsc}
                          onChange={(e) => setWIfsc(e.target.value)}
                          className="border-slate-850 bg-slate-950 text-white text-xs font-mono"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="wUpi">UPI ID (Optional, for instant UPI transfer)</Label>
                      <Input
                        id="wUpi"
                        placeholder="sandeep@upi"
                        value={wUpi}
                        onChange={(e) => setWUpi(e.target.value)}
                        className="border-slate-850 bg-slate-950 text-white text-xs font-mono"
                      />
                    </div>
                  </CardContent>
                  <CardFooter className="border-t border-slate-850/60 pt-4">
                    <Button
                      type="submit"
                      disabled={createWithdrawalMutation.isPending}
                      className="bg-rose-650 hover:bg-rose-550 text-white font-semibold text-xs ml-auto"
                    >
                      {createWithdrawalMutation.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Request Payout'}
                    </Button>
                  </CardFooter>
                </form>
              </Card>

              <Card className="border-slate-800 bg-slate-900/40 backdrop-blur-xl flex flex-col justify-center items-center p-6 text-center text-slate-500 text-xs">
                <PhoneCall className="h-8 w-8 text-indigo-400 mb-2" />
                <h4 className="font-bold text-slate-205 mb-1">Assisted Settle</h4>
                <p className="text-[10px] leading-relaxed">
                  Withdrawal triggers deduct from user balance instantly. Settlements are reviewed manually by admins. Double-check banking details before requesting.
                </p>
              </Card>
            </div>

            {/* Withdrawals Log */}
            <Card className="border-slate-800 bg-slate-900/40 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-sm font-bold text-slate-350">My Payout History</CardTitle>
              </CardHeader>
              <CardContent className="p-0 max-h-60 overflow-y-auto custom-scrollbar">
                {userWithdrawals.length === 0 ? (
                  <div className="py-12 text-center text-slate-500 text-xs italic">
                    No payout logs found.
                  </div>
                ) : (
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-850 bg-slate-950/45 text-slate-400 font-medium">
                        <th className="p-3">Bank Details</th>
                        <th className="p-3">Amount</th>
                        <th className="p-3">Status</th>
                        <th className="p-3 text-right">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {userWithdrawals.map((w: any) => (
                        <tr key={w._id || w.id} className="border-b border-slate-850 hover:bg-slate-900/10">
                          <td className="p-3 font-mono text-[11px]">
                            {w.bankDetails?.bankName} (Acc: ...{String(w.bankDetails?.accountNumber).slice(-4)})
                          </td>
                          <td className="p-3 font-bold text-white">₹{w.amount}</td>
                          <td className="p-3">{getStatusBadge(w.status)}</td>
                          <td className="p-3 text-right text-slate-550">
                            {w.createdAt ? new Date(w.createdAt).toLocaleDateString() : 'Just now'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab 4: UPI Wallet */}
          <TabsContent value="upi" className="mt-6 space-y-6">
            <div className="grid gap-6 md:grid-cols-3">
              {/* UPI Form */}
              <Card className="border-slate-800 bg-slate-900/40 backdrop-blur-xl md:col-span-1">
                <form onSubmit={handleUpiSubmit}>
                  <CardHeader>
                    <CardTitle className="text-base font-bold text-white flex items-center gap-2">
                      <Wallet className="h-5 w-5 text-indigo-400" />
                      {selectedUpi ? 'Edit UPI Wallet' : 'Add UPI Account'}
                    </CardTitle>
                    <CardDescription className="text-slate-500 text-xs">
                      Register a personal UPI address to receive instant payouts.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="upiHolderName">Account Holder Name</Label>
                      <Input
                        id="upiHolderName"
                        placeholder="Abhishek Mishra"
                        value={accountHolderName}
                        onChange={(e) => setAccountHolderName(e.target.value)}
                        className="border-slate-850 bg-slate-950 text-white text-xs"
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="upiVpa">UPI ID / VPA</Label>
                      <Input
                        id="upiVpa"
                        placeholder="abhishek@ybl"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        className="border-slate-850 bg-slate-950 text-white text-xs font-mono"
                        required
                      />
                    </div>
                    <div className="flex items-center gap-2 bg-slate-955/20 p-3 rounded-lg border border-slate-850/60">
                      <input
                        type="checkbox"
                        id="upiPrimary"
                        checked={isPrimary}
                        onChange={(e) => setIsPrimary(e.target.checked)}
                        className="rounded border-slate-800 text-indigo-650 bg-slate-950 focus:ring-indigo-500 h-4 w-4"
                      />
                      <Label htmlFor="upiPrimary" className="text-slate-300 text-xs font-medium cursor-pointer">Set as Primary Account</Label>
                    </div>
                  </CardContent>
                  <CardFooter className="border-t border-slate-850/60 pt-4 flex gap-2 justify-end">
                    {selectedUpi && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={resetUpiForm}
                        className="border-slate-800 text-slate-350 hover:bg-slate-850 hover:text-white text-xs"
                      >
                        Cancel
                      </Button>
                    )}
                    <Button
                      type="submit"
                      disabled={createUpiMutation.isPending || updateUpiMutation.isPending}
                      className="bg-indigo-650 hover:bg-indigo-550 text-white font-semibold text-xs"
                    >
                      {createUpiMutation.isPending || updateUpiMutation.isPending ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : selectedUpi ? (
                        'Save Changes'
                      ) : (
                        'Register UPI'
                      )}
                    </Button>
                  </CardFooter>
                </form>
              </Card>

              {/* UPI List */}
              <Card className="border-slate-800 bg-slate-900/40 backdrop-blur-xl md:col-span-2">
                <CardHeader className="flex flex-row items-center justify-between border-b border-slate-805/60 pb-3">
                  <div>
                    <CardTitle className="text-sm font-bold text-slate-355">My Registered UPI Handles</CardTitle>
                    <CardDescription className="text-slate-500 text-[10px]">
                      View and manage your registered VPAs. Primary handle will receive default payout deposits.
                    </CardDescription>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => refetchUserUpis()}
                    className="border-slate-850 bg-slate-950/40 text-slate-400 hover:text-white text-[10px] h-7 px-2"
                  >
                    <RefreshCw className="h-3 w-3 mr-1" />
                    Sync
                  </Button>
                </CardHeader>
                <CardContent className="p-0">
                  {userUpis.length === 0 ? (
                    <div className="py-20 text-center text-slate-500 text-xs italic">
                      No UPI accounts registered yet. Use the registration card to add one.
                    </div>
                  ) : (
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-850 bg-slate-950/45 text-slate-400 font-medium">
                          <th className="p-3">Holder Name</th>
                          <th className="p-3">UPI ID / VPA</th>
                          <th className="p-3">Priority</th>
                          <th className="p-3 pr-6 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {userUpis.map((upi: any) => {
                          const upiValId = upi._id || upi.id;
                          return (
                            <tr key={upiValId} className="border-b border-slate-850 hover:bg-slate-900/10">
                              <td className="p-3 font-semibold text-white">{upi.accountHolderName}</td>
                              <td className="p-3 font-mono text-indigo-400 text-sm">{upi.upiId}</td>
                              <td className="p-3">
                                {upi.isPrimary ? (
                                  <Badge className="bg-emerald-500/10 text-emerald-455 border border-emerald-500/20 text-[9px] px-1.5 py-0 font-bold">Primary</Badge>
                                ) : (
                                  <Badge variant="secondary" className="bg-slate-805 text-slate-455 text-[9px] px-1.5 py-0">Secondary</Badge>
                                )}
                              </td>
                              <td className="p-3 pr-6 text-right flex justify-end gap-1.5">
                                <Button
                                  onClick={() => handleEditUpi(upi)}
                                  variant="outline"
                                  size="icon"
                                  className="h-6 w-6 border-slate-800 bg-slate-950 text-slate-400 hover:text-white"
                                >
                                  <Edit className="h-3 w-3" />
                                </Button>
                                <Button
                                  onClick={() => deleteUpiMutation.mutate(upiValId)}
                                  variant="outline"
                                  size="icon"
                                  className="h-6 w-6 border-slate-800 bg-slate-950 text-rose-455 hover:bg-rose-500/10 hover:text-rose-400"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Tab 5: Referrals & Network */}
          <TabsContent value="referrals" className="mt-6 space-y-6">
            {/* Referral Stats */}
            <div className="grid gap-4 md:grid-cols-4">
              <Card className="border-slate-800 bg-slate-900/40 backdrop-blur-xl">
                <CardContent className="pt-6 text-center space-y-2">
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">My Referral Code</span>
                  <div className="flex items-center justify-center gap-2 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-850/65">
                    <span className="font-mono text-sm font-bold text-white select-all">{refStats.referralCode}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      type="button"
                      className="h-5 w-5 hover:bg-slate-800 text-slate-400 hover:text-white"
                      onClick={() => {
                        navigator.clipboard.writeText(refStats.referralCode);
                        toast.success('Referral code copied to clipboard!');
                      }}
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-slate-800 bg-slate-900/40 backdrop-blur-xl">
                <CardContent className="pt-6 flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Commission Earned</span>
                    <h3 className="text-xl font-bold text-white">₹{refStats.totalEarnings?.toLocaleString('en-IN') || 0}</h3>
                  </div>
                  <div className="h-9 w-9 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/15">
                    <Coins className="h-5 w-5" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-slate-800 bg-slate-900/40 backdrop-blur-xl">
                <CardContent className="pt-6 flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Total Network Team</span>
                    <h3 className="text-xl font-bold text-white">{refStats.totalReferrals || 0} Users</h3>
                  </div>
                  <div className="h-9 w-9 rounded-lg bg-emerald-500/10 text-emerald-450 flex items-center justify-center border border-emerald-500/15">
                    <Users className="h-5 w-5" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-slate-800 bg-slate-900/40 backdrop-blur-xl">
                <CardContent className="pt-4 flex flex-col justify-center gap-1.5">
                  <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider">Level Breakdown</span>
                  <div className="grid grid-cols-3 gap-1 text-center">
                    <div className="bg-slate-950/45 py-1 rounded border border-slate-850/60 text-[10px]">
                      <div className="text-slate-450 font-semibold text-[9px]">L1</div>
                      <div className="font-bold text-white text-[11px]">{refStats.level1Count || 0}</div>
                    </div>
                    <div className="bg-slate-950/45 py-1 rounded border border-slate-850/60 text-[10px]">
                      <div className="text-slate-450 font-semibold text-[9px]">L2</div>
                      <div className="font-bold text-white text-[11px]">{refStats.level2Count || 0}</div>
                    </div>
                    <div className="bg-slate-950/45 py-1 rounded border border-slate-850/60 text-[10px]">
                      <div className="text-slate-450 font-semibold text-[9px]">L3</div>
                      <div className="font-bold text-white text-[11px]">{refStats.level3Count || 0}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Team and Commission Ledger */}
            <div className="grid gap-6 md:grid-cols-2">
              {/* My Team Network */}
              <Card className="border-slate-800 bg-slate-900/40 backdrop-blur-xl">
                <CardHeader className="flex flex-row items-center justify-between border-b border-slate-855/65 pb-3">
                  <div>
                    <CardTitle className="text-sm font-bold text-slate-350">My Team Members</CardTitle>
                    <CardDescription className="text-slate-500 text-[10px]">
                      List of users who joined using your referral link across all 3 levels.
                    </CardDescription>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    type="button"
                    onClick={() => refetchTeam()}
                    className="border-slate-850 bg-slate-950/40 text-slate-400 hover:text-white text-[10px] h-7 px-2"
                  >
                    <RefreshCw className="h-3 w-3 mr-1" />
                    Sync
                  </Button>
                </CardHeader>
                <CardContent className="p-0 max-h-[350px] overflow-y-auto custom-scrollbar">
                  {team.length === 0 ? (
                    <div className="py-16 text-center text-slate-500 text-xs italic">
                      No team members in network yet. Share your referral code to build your network!
                    </div>
                  ) : (
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-850 bg-slate-950/45 text-slate-400 font-medium">
                          <th className="p-3">User Details</th>
                          <th className="p-3">Network Level</th>
                          <th className="p-3 pr-6 text-right">Joined On</th>
                        </tr>
                      </thead>
                      <tbody>
                        {team.map((member: any) => {
                          const mId = member._id || member.id;
                          return (
                            <tr key={mId} className="border-b border-slate-850 hover:bg-slate-900/10">
                              <td className="p-3">
                                <div className="font-semibold text-white">{member.fullName || 'Network Partner'}</div>
                                <div className="text-[10px] text-slate-500">{member.email}</div>
                              </td>
                              <td className="p-3">
                                <Badge className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[9px] px-1.5 py-0 font-bold">
                                  Level {member.level || 1}
                                </Badge>
                              </td>
                              <td className="p-3 pr-6 text-right text-slate-550 font-mono">
                                {member.createdAt ? new Date(member.createdAt).toLocaleDateString() : 'N/A'}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  )}
                </CardContent>
              </Card>

              {/* My Referral Commissions Log */}
              <Card className="border-slate-800 bg-slate-900/40 backdrop-blur-xl">
                <CardHeader className="flex flex-row items-center justify-between border-b border-slate-855/65 pb-3">
                  <div>
                    <CardTitle className="text-sm font-bold text-slate-355">My Commissions History</CardTitle>
                    <CardDescription className="text-slate-500 text-[10px]">
                      Ledger of rewards credited to your wallet from network member tasks.
                    </CardDescription>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    type="button"
                    onClick={() => refetchMyCommissions()}
                    className="border-slate-850 bg-slate-950/40 text-slate-400 hover:text-white text-[10px] h-7 px-2"
                  >
                    <RefreshCw className="h-3 w-3 mr-1" />
                    Sync
                  </Button>
                </CardHeader>
                <CardContent className="p-0 max-h-[350px] overflow-y-auto custom-scrollbar">
                  {myCommissions.length === 0 ? (
                    <div className="py-16 text-center text-slate-500 text-xs italic">
                      No commissions settled yet. Commissions credit when team members complete tasks.
                    </div>
                  ) : (
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-850 bg-slate-950/45 text-slate-400 font-medium">
                          <th className="p-3">Source User</th>
                          <th className="p-3">Level</th>
                          <th className="p-3">Earning</th>
                          <th className="p-3 pr-6 text-right">Settled Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {myCommissions.map((comm: any) => {
                          const cId = comm._id || comm.id;
                          const refereeEmail = comm.referredUser?.email || comm.referee?.email || 'Referee User';
                          const refereeName = comm.referredUser?.fullName || comm.referee?.fullName || 'Client User';

                          return (
                            <tr key={cId} className="border-b border-slate-850 hover:bg-slate-900/10">
                              <td className="p-3">
                                <div className="font-semibold text-slate-300">{refereeName}</div>
                                <div className="text-[10px] text-slate-500">{refereeEmail}</div>
                              </td>
                              <td className="p-3">
                                <Badge className="bg-emerald-500/10 text-emerald-450 border border-emerald-500/20 text-[9px] px-1.5 py-0 font-bold">
                                  L{comm.level || 1}
                                </Badge>
                              </td>
                              <td className="p-3 font-bold text-white">₹{comm.amount || 0}</td>
                              <td className="p-3 pr-6 text-right text-slate-550 font-mono">
                                {comm.createdAt ? new Date(comm.createdAt).toLocaleDateString() : 'Just now'}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
