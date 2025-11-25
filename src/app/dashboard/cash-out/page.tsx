
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Check, Banknote, Wallet, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { mockUsers, User } from '@/lib/data';
import { formatNumber } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';

const conversionRates = {
  diamond: {
    USD: 0.50,
    LD: 100,
  },
  gold: {
    USD: 0.01,
    LD: 1.9,
  },
};

const minWithdrawal = {
    gold: 500,
    diamond: 50,
}

type PayoutProvider = 'orange' | 'mtn';
type PlatformCurrency = 'gold' | 'diamond';
type RealCurrency = 'USD' | 'LD';

export default function CashOutPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [currentUser, setCurrentUser] = React.useState(mockUsers[0]);

  const [step, setStep] = React.useState(1);
  const [provider, setProvider] = React.useState<PayoutProvider | null>(null);
  const [accountName, setAccountName] = React.useState('');
  const [accountNumber, setAccountNumber] = React.useState('');
  
  const [platformCurrency, setPlatformCurrency] = React.useState<PlatformCurrency | null>(null);
  const [withdrawAmount, setWithdrawAmount] = React.useState('');
  
  const [realCurrency, setRealCurrency] = React.useState<RealCurrency | null>(null);
  
  const finalAmount = React.useMemo(() => {
    if (!platformCurrency || !realCurrency || !withdrawAmount) return 0;
    const amount = parseFloat(withdrawAmount);
    if (isNaN(amount) || amount <= 0) return 0;
    
    return amount * conversionRates[platformCurrency][realCurrency];
  }, [platformCurrency, realCurrency, withdrawAmount]);

  const canProceedToStep2 = provider && accountName && accountNumber;
  const canProceedToStep3 = platformCurrency && parseFloat(withdrawAmount || '0') >= (minWithdrawal[platformCurrency!] || 0) && parseFloat(withdrawAmount || '0') <= (currentUser.creatorBalance?.[platformCurrency!] || 0);
  
  const handleSubmit = () => {
    toast({
        title: "Payout Request Submitted",
        description: "Your request has been received and will be processed within 24 hours.",
    });
    router.push('/dashboard');
  }

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <>
            <CardHeader>
                <CardTitle>Step 1: Payout Destination</CardTitle>
                <CardDescription>Choose where you want to receive your money.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-2">
                    <Label>Select Mobile Money Provider</Label>
                    <RadioGroup value={provider || ''} onValueChange={(value) => setProvider(value as PayoutProvider)} className="grid grid-cols-2 gap-4">
                        <div>
                            <RadioGroupItem value="orange" id="orange" className="peer sr-only" />
                            <Label htmlFor="orange" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                Orange Money
                            </Label>
                        </div>
                         <div>
                            <RadioGroupItem value="mtn" id="mtn" className="peer sr-only" />
                            <Label htmlFor="mtn" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                MTN Momo
                            </Label>
                        </div>
                    </RadioGroup>
                </div>
                 {provider && (
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="accountName">Account Name</Label>
                            <Input id="accountName" placeholder="e.g. John Doe" value={accountName} onChange={(e) => setAccountName(e.target.value)} />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="accountNumber">Account Number</Label>
                            <Input id="accountNumber" type="tel" placeholder="e.g. 0770123456" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} />
                        </div>
                    </div>
                 )}
            </CardContent>
            <CardContent>
                <Button className="w-full" disabled={!canProceedToStep2} onClick={() => setStep(2)}>Next</Button>
            </CardContent>
          </>
        );
      case 2:
        return (
            <>
                <CardHeader>
                    <CardTitle>Step 2: Withdrawal Amount</CardTitle>
                    <CardDescription>Choose which currency and how much you want to withdraw.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <Label>Select currency to withdraw from</Label>
                        <RadioGroup value={platformCurrency || ''} onValueChange={(value) => setPlatformCurrency(value as PlatformCurrency)} className="grid grid-cols-2 gap-4">
                            <div>
                                <RadioGroupItem value="gold" id="gold" className="peer sr-only" />
                                <Label htmlFor="gold" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                    🪙 Gold
                                </Label>
                            </div>
                             <div>
                                <RadioGroupItem value="diamond" id="diamond" className="peer sr-only" />
                                <Label htmlFor="diamond" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                    💎 Diamond
                                </Label>
                            </div>
                        </RadioGroup>
                    </div>
                    {platformCurrency && (
                        <div className="space-y-2">
                            <Label htmlFor="withdrawAmount">Amount to Withdraw</Label>
                            <Input 
                                id="withdrawAmount" 
                                type="number" 
                                placeholder={`e.g. ${minWithdrawal[platformCurrency]}`}
                                value={withdrawAmount} 
                                onChange={(e) => setWithdrawAmount(e.target.value)}
                            />
                            <p className="text-xs text-muted-foreground">
                                Minimum withdrawal: {minWithdrawal[platformCurrency]} {platformCurrency}. 
                                Your balance: {formatNumber(currentUser.creatorBalance?.[platformCurrency] || 0)}
                            </p>
                        </div>
                    )}
                </CardContent>
                <CardContent className="flex gap-2">
                    <Button variant="outline" onClick={() => setStep(1)}>Back</Button>
                    <Button className="w-full" disabled={!canProceedToStep3} onClick={() => setStep(3)}>Next</Button>
                </CardContent>
            </>
        )
       case 3:
        return (
             <>
                <CardHeader>
                    <CardTitle>Step 3: Confirm and Submit</CardTitle>
                    <CardDescription>Review your payout details and submit your request.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <Label>Select payout currency</Label>
                        <RadioGroup value={realCurrency || ''} onValueChange={(value) => setRealCurrency(value as RealCurrency)} className="grid grid-cols-2 gap-4">
                            <div>
                                <RadioGroupItem value="USD" id="USD" className="peer sr-only" />
                                <Label htmlFor="USD" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                    USD
                                </Label>
                            </div>
                             <div>
                                <RadioGroupItem value="LD" id="LD" className="peer sr-only" />
                                <Label htmlFor="LD" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                    LD
                                </Label>
                            </div>
                        </RadioGroup>
                    </div>
                    {realCurrency && (
                        <Alert>
                            <Info className="h-4 w-4"/>
                            <AlertTitle>You will receive</AlertTitle>
                            <AlertDescription className="text-2xl font-bold">
                                {realCurrency === 'USD' ? '$' : ''}{finalAmount.toFixed(2)} {realCurrency}
                            </AlertDescription>
                        </Alert>
                    )}
                    <Separator />
                    <div className="space-y-2 text-sm text-muted-foreground">
                        <h4 className="font-semibold text-foreground">Request Summary</h4>
                        <p><strong>Withdrawal:</strong> {withdrawAmount} {platformCurrency === 'gold' ? '🪙' : '💎'}</p>
                        <p><strong>Provider:</strong> {provider === 'orange' ? 'Orange Money' : 'MTN Momo'}</p>
                        <p><strong>Account:</strong> {accountName} ({accountNumber})</p>
                    </div>
                </CardContent>
                <CardContent className="flex gap-2">
                     <Button variant="outline" onClick={() => setStep(2)}>Back</Button>
                    <Button className="w-full" disabled={!realCurrency || finalAmount <= 0} onClick={handleSubmit}>
                        <Check className="mr-2 h-4 w-4"/> Submit Request
                    </Button>
                </CardContent>
             </>
        )
      default:
        return null;
    }
  };

  return (
    <div className="container mx-auto max-w-2xl py-4 sm:py-6">
      <header className="mb-6 flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.push('/dashboard')}>
          <ArrowLeft />
        </Button>
        <h1 className="font-headline text-3xl font-bold">Cash Out</h1>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
        <Card className="flex flex-col justify-between">
            <CardHeader>
                <CardTitle className="text-lg text-muted-foreground">Gold Balance</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-4xl font-bold flex items-center">
                    🪙 {formatNumber(currentUser.creatorBalance?.gold || 0)}
                </p>
            </CardContent>
        </Card>
        <Card className="flex flex-col justify-between">
            <CardHeader>
                <CardTitle className="text-lg text-muted-foreground">Diamond Balance</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-4xl font-bold flex items-center">
                    💎 {formatNumber(currentUser.creatorBalance?.diamonds || 0)}
                </p>
            </CardContent>
        </Card>
      </div>

      <Card>{renderStep()}</Card>
    </div>
  );
}

