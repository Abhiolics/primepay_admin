'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi, upiApi } from '@/lib/api';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  Loader2, 
  Settings, 
  Coins, 
  Phone, 
  AlertTriangle,
  QrCode,
  Building,
  Plus,
  Edit,
  Trash2,
  Save,
  CheckCircle2,
  Wallet,
  RefreshCw
} from 'lucide-react';
import { toast } from 'sonner';

// Fallback settings mockup
const fallbackSettings = {
  maintenanceMode: false,
  maintenanceMessage: 'The system is currently undergoing scheduled maintenance. Please check back later.',
  forceUpdate: false,
  updateMessage: 'A critical update is available. Please update your application to continue.',
  currentVersion: '1.0.0',
  qrCode: {
    enabled: false,
    imageUrl: '',
  },
  bankAccount: {
    enabled: true,
    accountHolder: 'Sandeep Gupta',
    bankName: 'State Bank of India',
    accountNumber: '123456789012',
    ifscCode: 'SBIN0001234',
  },
  upis: [
    { upiId: 'payee1@upi', payeeName: 'Sandeep Gupta', enabled: true },
    { upiId: 'payee2@upi', payeeName: 'MDPay Services', enabled: false }
  ],
  contacts: [
    { _id: '6a267c8d0913d8ca8ada628b', type: 'whatsapp', label: 'Urgent Support', value: '9198140806' },
    { _id: '6a267cd10913d8ca8ada62b3', type: 'support', label: 'Help Desk', value: 'https://example.com/support' },
  ]
};

export default function SettingsPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('app');

  const [mounted, setMounted] = useState(false);
  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Fetch Settings
  const { data: settingsRes, isLoading: isQueryLoading, error, isError } = useQuery({
    queryKey: ['admin', 'settings'],
    queryFn: () => adminApi.getSettings(),
    enabled: mounted,
  });

  // Fetch UPI Directory (Admin)
  const { data: upisRes, isLoading: isUpiLoading, error: upiError, isError: isUpiError, refetch: refetchUpis } = useQuery({
    queryKey: ['admin', 'upis'],
    queryFn: () => upiApi.getAllUpisAdmin(),
    enabled: mounted && activeTab === 'upi',
  });

  const getUpisList = () => {
    if (!upisRes) return [];
    const rData = upisRes.data?.data;
    if (Array.isArray(rData)) return rData;
    if (rData && typeof rData === 'object') {
      for (const key of Object.keys(rData)) {
        if (Array.isArray((rData as any)[key])) return (rData as any)[key];
      }
    }
    const responseData = upisRes.data;
    if (Array.isArray(responseData)) return responseData;
    if (responseData && typeof responseData === 'object') {
      for (const key of Object.keys(responseData)) {
        if (Array.isArray((responseData as any)[key])) return (responseData as any)[key];
      }
    }
    return [];
  };

  const upiList = getUpisList();

  const isLoading = !mounted || isQueryLoading;

  const settings = settingsRes?.data?.data || settingsRes?.data || fallbackSettings;
  const contacts = settings.contacts ?? fallbackSettings.contacts;


  // Mutations
  const maintenanceMutation = useMutation({
    mutationFn: (data: any) => adminApi.updateMaintenance(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'settings'] });
      toast.success('Maintenance mode configurations updated');
    },
    onError: (err: any) => toast.error(err.message || 'Failed to update maintenance settings')
  });

  const appControlMutation = useMutation({
    mutationFn: (data: any) => adminApi.updateAppControl(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'settings'] });
      toast.success('App update parameters updated');
    },
    onError: (err: any) => toast.error(err.message || 'Failed to update app control settings')
  });

  const paymentMutation = useMutation({
    mutationFn: (data: any) => adminApi.updatePaymentMethods(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'settings'] });
      toast.success('Deposit payment methods updated');
    },
    onError: (err: any) => toast.error(err.message || 'Failed to update payment settings')
  });

  // Contacts mutations
  const [editingContact, setEditingContact] = useState<any>(null);
  const [isContactFormOpen, setIsContactFormOpen] = useState(false);
  const [cType, setCType] = useState('whatsapp');
  const [cLabel, setCLabel] = useState('');
  const [cValue, setCValue] = useState('');

  const addContactMutation = useMutation({
    mutationFn: (data: any) => adminApi.addContact(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'settings'] });
      toast.success('Support contact added');
      closeContactForm();
    },
    onError: (err: any) => toast.error(err.message || 'Failed to add contact')
  });

  const updateContactMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => adminApi.updateContact(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'settings'] });
      toast.success('Support contact updated');
      closeContactForm();
    },
    onError: (err: any) => toast.error(err.message || 'Failed to update contact')
  });

  const deleteContactMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteContact(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'settings'] });
      toast.success('Support contact deleted');
    },
    onError: (err: any) => toast.error(err.message || 'Failed to delete contact')
  });

  // State bindings for direct updates (initialized when data is ready or fallback)
  // Maintenance bindings
  const [mMode, setMMode] = useState(settings.maintenanceMode);
  const [mMessage, setMMessage] = useState(settings.maintenanceMessage);

  // App Control bindings
  const [fUpdate, setFUpdate] = useState(settings.forceUpdate);
  const [uMessage, setUMessage] = useState(settings.updateMessage);
  const [cVersion, setCVersion] = useState(settings.currentVersion);

  // Bank bindings
  const [bankEnabled, setBankEnabled] = useState(settings.bankAccount?.enabled);
  const [bHolder, setBHolder] = useState(settings.bankAccount?.accountHolder);
  const [bName, setBName] = useState(settings.bankAccount?.bankName);
  const [bNumber, setBNumber] = useState(settings.bankAccount?.accountNumber);
  const [bIfsc, setBIfsc] = useState(settings.bankAccount?.ifscCode);

  // Merchant UPI configurations state
  const [merchantUpis, setMerchantUpis] = useState<any[]>(settings.upis ?? fallbackSettings.upis ?? []);
  const [isUpiFormOpen, setIsUpiFormOpen] = useState(false);
  const [editingUpiIndex, setEditingUpiIndex] = useState<number | null>(null);
  const [upiIdInput, setUpiIdInput] = useState('');
  const [payeeNameInput, setPayeeNameInput] = useState('');
  const [upiEnabledInput, setUpiEnabledInput] = useState(true);

  const openUpiAdd = () => {
    setEditingUpiIndex(null);
    setUpiIdInput('');
    setPayeeNameInput('');
    setUpiEnabledInput(true);
    setIsUpiFormOpen(true);
  };

  const openUpiEdit = (upi: any, index: number) => {
    setEditingUpiIndex(index);
    setUpiIdInput(upi.upiId);
    setPayeeNameInput(upi.payeeName);
    setUpiEnabledInput(upi.enabled ?? true);
    setIsUpiFormOpen(true);
  };

  const closeUpiForm = () => {
    setEditingUpiIndex(null);
    setUpiIdInput('');
    setPayeeNameInput('');
    setUpiEnabledInput(true);
    setIsUpiFormOpen(false);
  };

  const handleUpiSubmitLocal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!upiIdInput || !payeeNameInput) return;

    const newUpi = {
      upiId: upiIdInput,
      payeeName: payeeNameInput,
      enabled: upiEnabledInput
    };

    if (editingUpiIndex !== null) {
      const updated = [...merchantUpis];
      updated[editingUpiIndex] = newUpi;
      setMerchantUpis(updated);
    } else {
      setMerchantUpis([...merchantUpis, newUpi]);
    }
    closeUpiForm();
    toast.success(editingUpiIndex !== null ? 'UPI address updated locally' : 'UPI address added locally');
  };

  const deleteMerchantUpi = (index: number) => {
    const updated = merchantUpis.filter((_, i) => i !== index);
    setMerchantUpis(updated);
    toast.success('UPI address removed locally');
  };

  // Keep state synced when API responds
  React.useEffect(() => {
    if (settingsRes?.data) {
      const s = settingsRes.data.data || settingsRes.data;
      if (s) {
        setMMode(s.maintenanceMode ?? fallbackSettings.maintenanceMode);
        setMMessage(s.maintenanceMessage ?? fallbackSettings.maintenanceMessage);
        setFUpdate(s.forceUpdate ?? fallbackSettings.forceUpdate);
        setUMessage(s.updateMessage ?? fallbackSettings.updateMessage);
        setCVersion(s.currentVersion ?? fallbackSettings.currentVersion);
        setBankEnabled(s.bankAccount?.enabled ?? fallbackSettings.bankAccount.enabled);
        setBHolder(s.bankAccount?.accountHolder ?? fallbackSettings.bankAccount.accountHolder);
        setBName(s.bankAccount?.bankName ?? fallbackSettings.bankAccount.bankName);
        setBNumber(s.bankAccount?.accountNumber ?? fallbackSettings.bankAccount.accountNumber);
        setBIfsc(s.bankAccount?.ifscCode ?? fallbackSettings.bankAccount.ifscCode);
        setMerchantUpis(s.upis ?? fallbackSettings.upis ?? []);
      }
    }
  }, [settingsRes]);

  const handleMaintenanceSave = (e: React.FormEvent) => {
    e.preventDefault();
    maintenanceMutation.mutate({ maintenanceMode: mMode, maintenanceMessage: mMessage });
  };

  const handleAppControlSave = (e: React.FormEvent) => {
    e.preventDefault();
    appControlMutation.mutate({ forceUpdate: fUpdate, updateMessage: uMessage, currentVersion: cVersion });
  };

  const handlePaymentSave = (e: React.FormEvent) => {
    e.preventDefault();
    paymentMutation.mutate({
      qrCode: { enabled: false, imageUrl: "" },
      bankAccount: {
        enabled: bankEnabled,
        accountHolder: bHolder,
        bankName: bName,
        accountNumber: bNumber,
        ifscCode: bIfsc
      },
      upis: merchantUpis
    });
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cLabel || !cValue) return;
    const payload = { type: cType, label: cLabel, value: cValue };
    if (editingContact) {
      updateContactMutation.mutate({ id: editingContact._id || editingContact.id, data: payload });
    } else {
      addContactMutation.mutate(payload);
    }
  };

  const openContactEdit = (contact: any) => {
    setEditingContact(contact);
    setCType(contact.type);
    setCLabel(contact.label);
    setCValue(contact.value);
    setIsContactFormOpen(true);
  };

  const closeContactForm = () => {
    setEditingContact(null);
    setCType('whatsapp');
    setCLabel('');
    setCValue('');
    setIsContactFormOpen(false);
  };

  if (isError) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center gap-4 text-center p-6 border border-dashed border-rose-500/20 bg-rose-500/5 rounded-xl max-w-2xl mx-auto">
        <p className="text-sm text-rose-400 font-semibold">Failed to fetch settings configurations</p>
        <p className="text-xs text-rose-455">{error instanceof Error ? error.message : 'Unknown error'}</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
        <p className="text-sm text-slate-400">Loading system parameters...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-3xl font-extrabold tracking-tight text-white">System Settings</h1>
        <p className="text-slate-400 text-sm">Manage platform maintenance states, configure billing details, and update customer contact logs.</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="border-slate-800 bg-slate-900 text-slate-400">
          <TabsTrigger value="app" className="data-[state=active]:bg-indigo-650 data-[state=active]:text-white gap-1.5">
            <Settings className="h-4 w-4" /> App Controls
          </TabsTrigger>
          <TabsTrigger value="billing" className="data-[state=active]:bg-indigo-650 data-[state=active]:text-white gap-1.5">
            <Coins className="h-4 w-4" /> Payment Setup
          </TabsTrigger>
          <TabsTrigger value="contacts" className="data-[state=active]:bg-indigo-650 data-[state=active]:text-white gap-1.5">
            <Phone className="h-4 w-4" /> Support Channels
          </TabsTrigger>
          <TabsTrigger value="upi" className="data-[state=active]:bg-indigo-650 data-[state=active]:text-white gap-1.5">
            <Wallet className="h-4 w-4" /> UPI Directory
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: App Maintenance Controls */}
        <TabsContent value="app" className="mt-6 space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Maintenance Mode */}
            <Card className="border-slate-800 bg-slate-900/40 backdrop-blur-xl">
              <form onSubmit={handleMaintenanceSave}>
                <CardHeader>
                  <CardTitle className="text-base font-bold text-white flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-amber-500" />
                    Maintenance Mode
                  </CardTitle>
                  <CardDescription className="text-slate-500 text-xs">
                    Suspend user API activities. Admins bypass this setting automatically.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between rounded-lg border border-slate-850 bg-slate-950/45 p-3.5">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm font-semibold text-slate-200">Enable Maintenance</span>
                      <span className="text-[10px] text-slate-550">Restricts user interfaces instantly</span>
                    </div>
                    <Switch 
                      checked={mMode} 
                      onCheckedChange={setMMode} 
                      className="data-[state=checked]:bg-indigo-600"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="mMessage">Maintenance Warning Message</Label>
                    <Textarea
                      id="mMessage"
                      value={mMessage}
                      onChange={(e) => setMMessage(e.target.value)}
                      className="border-slate-800 bg-slate-950 text-white placeholder:text-slate-700 h-24 text-xs resize-none"
                      disabled={!mMode}
                      required
                    />
                  </div>
                </CardContent>
                <CardFooter className="border-t border-slate-850/60 pt-4">
                  <Button
                    type="submit"
                    disabled={maintenanceMutation.isPending}
                    className="bg-indigo-650 hover:bg-indigo-550 text-white font-semibold text-xs ml-auto gap-1.5"
                  >
                    {maintenanceMutation.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                    Save Config
                  </Button>
                </CardFooter>
              </form>
            </Card>

            {/* Version control */}
            <Card className="border-slate-800 bg-slate-900/40 backdrop-blur-xl">
              <form onSubmit={handleAppControlSave}>
                <CardHeader>
                  <CardTitle className="text-base font-bold text-white flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-indigo-400" />
                    App Version Controls
                  </CardTitle>
                  <CardDescription className="text-slate-500 text-xs">
                    Push forced upgrades to mobile or web client application shells.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between rounded-lg border border-slate-850 bg-slate-950/45 p-3.5">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm font-semibold text-slate-200">Force App Update</span>
                      <span className="text-[10px] text-slate-550">Lock screen until update completes</span>
                    </div>
                    <Switch 
                      checked={fUpdate} 
                      onCheckedChange={setFUpdate}
                      className="data-[state=checked]:bg-indigo-600"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div className="col-span-1 space-y-1.5">
                      <Label htmlFor="cVersion">Target Version</Label>
                      <Input
                        id="cVersion"
                        value={cVersion}
                        onChange={(e) => setCVersion(e.target.value)}
                        className="border-slate-800 bg-slate-950 text-white font-mono"
                        required
                      />
                    </div>
                    <div className="col-span-2 space-y-1.5">
                      <Label htmlFor="uMessage">Upgrade Description</Label>
                      <Input
                        id="uMessage"
                        value={uMessage}
                        onChange={(e) => setUMessage(e.target.value)}
                        className="border-slate-800 bg-slate-950 text-white text-xs"
                        required
                      />
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="border-t border-slate-850/60 pt-4">
                  <Button
                    type="submit"
                    disabled={appControlMutation.isPending}
                    className="bg-indigo-650 hover:bg-indigo-550 text-white font-semibold text-xs ml-auto gap-1.5"
                  >
                    {appControlMutation.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                    Update Version
                  </Button>
                </CardFooter>
              </form>
            </Card>
          </div>
        </TabsContent>

        {/* Tab 2: Billing QR Code & Bank Accounts */}
        <TabsContent value="billing" className="mt-6">
          <Card className="border-slate-800 bg-slate-900/40 backdrop-blur-xl">
            <form onSubmit={handlePaymentSave}>
              <CardHeader>
                <CardTitle className="text-base font-bold text-white flex items-center gap-2">
                  <Coins className="h-5 w-5 text-indigo-400" />
                  Deposit Payment Gateways
                </CardTitle>
                <CardDescription className="text-slate-500 text-xs">
                  Set bank credentials and merchant UPI configurations visible to users when making deposits.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                
                {/* Bank Account Section */}
                <div className="space-y-4 pb-6 border-b border-slate-850">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-1.5">
                      <Building className="h-4 w-4 text-slate-405" /> Bank Transfer credentials
                    </h3>
                    <Switch checked={bankEnabled} onCheckedChange={setBankEnabled} className="data-[state=checked]:bg-indigo-600" />
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="bHolder">Account Holder Name</Label>
                      <Input
                        id="bHolder"
                        value={bHolder}
                        onChange={(e) => setBHolder(e.target.value)}
                        className="border-slate-800 bg-slate-950 text-white text-xs"
                        disabled={!bankEnabled}
                        required={bankEnabled}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="bName">Bank Name</Label>
                      <Input
                        id="bName"
                        value={bName}
                        onChange={(e) => setBName(e.target.value)}
                        className="border-slate-800 bg-slate-950 text-white text-xs"
                        disabled={!bankEnabled}
                        required={bankEnabled}
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="bNumber">Account Number</Label>
                      <Input
                        id="bNumber"
                        value={bNumber}
                        onChange={(e) => setBNumber(e.target.value)}
                        className="border-slate-800 bg-slate-950 text-white text-xs"
                        disabled={!bankEnabled}
                        required={bankEnabled}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="bIfsc">IFSC Swift Code</Label>
                      <Input
                        id="bIfsc"
                        value={bIfsc}
                        onChange={(e) => setBIfsc(e.target.value)}
                        className="border-slate-800 bg-slate-950 text-white text-xs font-mono"
                        disabled={!bankEnabled}
                        required={bankEnabled}
                      />
                    </div>
                  </div>
                </div>

                {/* UPI Gateway Credentials */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col gap-0.5">
                      <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-1.5">
                        <Wallet className="h-4 w-4 text-indigo-400" /> UPI Credentials
                      </h3>
                      <span className="text-[10px] text-slate-500">Configure multiple active merchant UPI handles for user deposits.</span>
                    </div>
                    <Button
                      type="button"
                      onClick={openUpiAdd}
                      className="bg-indigo-650 hover:bg-indigo-550 text-white font-semibold gap-1.5 h-8 text-xs px-3"
                    >
                      <Plus className="h-4 w-4" /> Add UPI VPA
                    </Button>
                  </div>

                  {merchantUpis.length === 0 ? (
                    <div className="py-8 text-center text-slate-550 text-xs italic border border-dashed border-slate-850 rounded-lg">
                      No merchant UPI VPAs configured yet. Click "Add UPI VPA" above.
                    </div>
                  ) : (
                    <div className="border border-slate-850 rounded-lg overflow-hidden bg-slate-950/20">
                      <Table>
                        <TableHeader className="bg-slate-950/40 border-b border-slate-850">
                          <TableRow className="border-slate-850 hover:bg-transparent">
                            <TableHead className="text-slate-400 font-semibold text-xs py-2.5 pl-6">Payee Name</TableHead>
                            <TableHead className="text-slate-400 font-semibold text-xs py-2.5">UPI ID (VPA)</TableHead>
                            <TableHead className="text-slate-400 font-semibold text-xs py-2.5 text-center">Status</TableHead>
                            <TableHead className="text-slate-400 font-semibold text-xs py-2.5 pr-6 text-right">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {merchantUpis.map((upi: any, index: number) => (
                            <TableRow key={upi.id || index} className="border-slate-850 hover:bg-slate-900/15 transition-colors">
                              <TableCell className="py-3 pl-6 text-xs text-white font-semibold">{upi.payeeName}</TableCell>
                              <TableCell className="py-3 text-xs text-indigo-400 font-mono font-semibold">{upi.upiId}</TableCell>
                              <TableCell className="py-3 text-center">
                                {upi.enabled ? (
                                  <Badge className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] px-1.5 py-0 font-bold">Active</Badge>
                                ) : (
                                  <Badge variant="secondary" className="bg-slate-800 text-slate-500 text-[9px] px-1.5 py-0 font-bold">Disabled</Badge>
                                )}
                              </TableCell>
                              <TableCell className="py-3 pr-6 text-right">
                                <div className="flex justify-end gap-1.5">
                                  <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => openUpiEdit(upi, index)}
                                    className="h-7 w-7 p-0 border-slate-800 bg-slate-950 text-slate-400 hover:text-white"
                                  >
                                    <Edit className="h-3.5 w-3.5" />
                                  </Button>
                                  <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => deleteMerchantUpi(index)}
                                    className="h-7 w-7 p-0 border-slate-850 text-rose-450 hover:bg-rose-500/10 hover:text-rose-400"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </div>
              </CardContent>
              <CardFooter className="border-t border-slate-850/60 pt-4">
                <Button
                  type="submit"
                  disabled={paymentMutation.isPending}
                  className="bg-indigo-650 hover:bg-indigo-550 text-white font-semibold text-xs ml-auto gap-1.5"
                >
                  {paymentMutation.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                  Save Payment Channels
                </Button>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>

        {/* Tab 3: Support Contacts */}
        <TabsContent value="contacts" className="mt-6 space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-semibold text-slate-350">Platform Support Lines</h2>
            <Button
              onClick={() => setIsContactFormOpen(true)}
              className="bg-indigo-650 hover:bg-indigo-550 text-white font-semibold gap-1.5 size-sm h-9 text-xs"
            >
              <Plus className="h-4 w-4" /> Add Line
            </Button>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {contacts.map((contact: any) => {
              const cid = contact._id || contact.id;
              return (
                <Card key={cid} className="border-slate-800 bg-slate-900/40 backdrop-blur-xl">
                  <CardHeader className="pb-3 flex flex-row items-center justify-between">
                    <div className="flex flex-col gap-0.5">
                      <CardTitle className="text-sm font-bold text-white capitalize">{contact.label}</CardTitle>
                      <CardDescription className="text-[10px] text-slate-500 uppercase tracking-wider">{contact.type}</CardDescription>
                    </div>
                    <Badge variant="outline" className="bg-indigo-500/5 text-indigo-400 border-indigo-500/15 text-[10px] font-mono select-none">
                      {contact.type === 'whatsapp' ? 'Phone Line' : 'Redirect Link'}
                    </Badge>
                  </CardHeader>
                  <CardContent>
                    <div className="rounded-lg bg-slate-950/45 border border-slate-850/60 p-3.5 font-mono text-xs text-slate-250 truncate">
                      {contact.value}
                    </div>
                  </CardContent>
                  <CardFooter className="flex gap-2 border-t border-slate-850/60 pt-3 mt-1.5">
                    <Button
                      onClick={() => openContactEdit(contact)}
                      variant="outline"
                      size="sm"
                      className="flex-1 h-8 border-slate-800 bg-slate-950 text-slate-350 hover:bg-slate-850 hover:text-white text-xs gap-1.5"
                    >
                      <Edit className="h-3.5 w-3.5" /> Edit
                    </Button>
                    <Button
                      onClick={() => deleteContactMutation.mutate(cid)}
                      variant="outline"
                      size="sm"
                      className="border-slate-850 text-rose-400 hover:bg-rose-500/10 hover:text-rose-350 hover:border-rose-500/20 text-xs gap-1.5 px-3"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* Tab 4: UPI Directory */}
        <TabsContent value="upi" className="mt-6">
          <Card className="border-slate-800 bg-slate-900/40 backdrop-blur-xl">
            <CardHeader className="flex flex-row items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <CardTitle className="text-base font-bold text-white flex items-center gap-2">
                  <Wallet className="h-5 w-5 text-indigo-400" />
                  Global UPI Directory
                </CardTitle>
                <CardDescription className="text-slate-500 text-xs">
                  Review and audit registered UPI handles across all client wallets.
                </CardDescription>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => refetchUpis()}
                disabled={isUpiLoading}
                className="border-slate-850 bg-slate-950/40 text-slate-400 hover:text-white text-xs"
              >
                <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${isUpiLoading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              {isUpiLoading ? (
                <div className="flex h-60 flex-col items-center justify-center gap-4">
                  <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
                  <p className="text-sm text-slate-400">Loading UPI directory...</p>
                </div>
              ) : isUpiError ? (
                <div className="flex h-60 flex-col items-center justify-center gap-2 text-rose-455 p-6 text-center">
                  <AlertTriangle className="h-8 w-8 text-rose-500" />
                  <p className="text-sm font-semibold">Failed to fetch UPI records</p>
                  <p className="text-xs text-rose-500/80">{upiError instanceof Error ? upiError.message : 'Unknown error'}</p>
                </div>
              ) : upiList.length === 0 ? (
                <div className="py-20 text-center text-slate-500 text-sm">
                  No user UPI accounts registered on the platform.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader className="bg-slate-950/20 border-b border-slate-800">
                      <TableRow className="border-slate-850 hover:bg-transparent">
                        <TableHead className="text-slate-400 font-semibold text-xs py-3.5 pl-6">Owner Name</TableHead>
                        <TableHead className="text-slate-400 font-semibold text-xs py-3.5">UPI Address / VPA</TableHead>
                        <TableHead className="text-slate-400 font-semibold text-xs py-3.5">Owner User Account</TableHead>
                        <TableHead className="text-slate-400 font-semibold text-xs py-3.5">Priority</TableHead>
                        <TableHead className="text-slate-400 font-semibold text-xs py-3.5 pr-6 text-right">Created At</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {upiList.map((upi: any) => {
                        const upiIdVal = upi._id || upi.id;
                        const userEmail = upi.userId?.email || upi.user?.email || upi.userId || 'N/A';
                        const userFullName = upi.userId?.fullName || upi.user?.fullName || 'Client User';

                        return (
                          <TableRow key={upiIdVal} className="border-slate-850 hover:bg-slate-850/20">
                            <TableCell className="py-3.5 pl-6 font-medium text-white text-sm">
                              {upi.accountHolderName || 'N/A'}
                            </TableCell>
                            <TableCell className="py-3.5 font-mono text-indigo-400 text-sm">
                              {upi.upiId}
                            </TableCell>
                            <TableCell className="py-3.5">
                              <div className="text-white text-xs font-semibold">{userFullName}</div>
                              <div className="text-slate-500 text-xs">{userEmail}</div>
                            </TableCell>
                            <TableCell className="py-3.5">
                              {upi.isPrimary ? (
                                <Badge className="bg-emerald-500/10 text-emerald-450 hover:bg-emerald-500/10 border border-emerald-500/20 text-[10px] px-2 py-0.5 font-bold">
                                  Primary
                                </Badge>
                              ) : (
                                <Badge variant="secondary" className="bg-slate-800 text-slate-400 text-[10px] px-2 py-0.5">
                                  Secondary
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell className="py-3.5 pr-6 text-right text-xs text-slate-500 font-mono">
                              {upi.createdAt ? new Date(upi.createdAt).toLocaleString('en-IN') : 'Just now'}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Contact Form Dialog */}
      <Dialog open={isContactFormOpen} onOpenChange={(val) => !val && closeContactForm()}>
        <DialogContent className="border-slate-800 bg-slate-900 text-white max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Phone className="h-5 w-5 text-indigo-400" />
              {editingContact ? 'Edit Support Line' : 'Add Support Channel'}
            </DialogTitle>
            <DialogDescription className="text-slate-400 text-xs">
              Vouchers and lines will show up in the customer support pages.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleContactSubmit} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="cType">Channel Type</Label>
              <select
                id="cType"
                value={cType}
                onChange={(e) => setCType(e.target.value)}
                className="w-full rounded-md border border-slate-800 bg-slate-950 text-white px-3 py-2 text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                <option value="whatsapp" className="bg-slate-900 text-white">WhatsApp Direct Number</option>
                <option value="support" className="bg-slate-900 text-white">Support URL Link</option>
                <option value="email" className="bg-slate-900 text-white">Support Email Address</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cLabel">Channel Label</Label>
              <Input
                id="cLabel"
                placeholder="Urgent WhatsApp Help / Customer Desk"
                value={cLabel}
                onChange={(e) => setCLabel(e.target.value)}
                className="border-slate-800 bg-slate-950 text-white text-xs"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cValue">Connection Endpoint (Link/Number)</Label>
              <Input
                id="cValue"
                placeholder="9198140806 / https://help.mdpay.info"
                value={cValue}
                onChange={(e) => setCValue(e.target.value)}
                className="border-slate-800 bg-slate-950 text-white text-xs font-mono"
                required
              />
            </div>

            <DialogFooter className="pt-4 gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={closeContactForm}
                className="border-slate-800 text-slate-355 hover:bg-slate-850 hover:text-white text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={addContactMutation.isPending || updateContactMutation.isPending}
                className="bg-indigo-650 hover:bg-indigo-550 text-white font-semibold text-xs"
              >
                {addContactMutation.isPending || updateContactMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  editingContact ? 'Save Changes' : 'Add Contact'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Merchant UPI Configuration Dialog */}
      <Dialog open={isUpiFormOpen} onOpenChange={(val) => !val && closeUpiForm()}>
        <DialogContent className="border-slate-800 bg-slate-900 text-white max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Wallet className="h-5 w-5 text-indigo-400" />
              {editingUpiIndex !== null ? 'Edit Merchant UPI VPA' : 'Add Merchant UPI VPA'}
            </DialogTitle>
            <DialogDescription className="text-slate-400 text-xs">
              Configure deposit virtual payment addresses for client transactions.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleUpiSubmitLocal} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="payeeNameInput">Payee Name</Label>
              <Input
                id="payeeNameInput"
                placeholder="e.g. MDPay Services Ltd"
                value={payeeNameInput}
                onChange={(e) => setPayeeNameInput(e.target.value)}
                className="border-slate-800 bg-slate-950 text-white text-xs"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="upiIdInput">UPI ID (VPA Address)</Label>
              <Input
                id="upiIdInput"
                placeholder="e.g. mdpay@okaxis"
                value={upiIdInput}
                onChange={(e) => setUpiIdInput(e.target.value)}
                className="border-slate-800 bg-slate-950 text-white text-xs font-mono"
                required
              />
            </div>

            <div className="flex items-center justify-between rounded-lg border border-slate-850 bg-slate-950/45 p-3">
              <div className="flex flex-col gap-0.5">
                <span className="text-xs font-semibold text-slate-200">Active Status</span>
                <span className="text-[9px] text-slate-550">Users can pay to this address immediately</span>
              </div>
              <Switch 
                checked={upiEnabledInput} 
                onCheckedChange={setUpiEnabledInput}
                className="data-[state=checked]:bg-indigo-600"
              />
            </div>

            <DialogFooter className="pt-4 gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={closeUpiForm}
                className="border-slate-800 text-slate-355 hover:bg-slate-850 hover:text-white text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-indigo-650 hover:bg-indigo-550 text-white font-semibold text-xs"
              >
                {editingUpiIndex !== null ? 'Save Changes' : 'Add UPI VPA'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
