
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2, Send, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AppContext } from '@/context/app-context';
import { useToast } from '@/hooks/use-toast';
import { requestPayoutVerification } from '@/services/verificationService';
import type { User } from '@/lib/data';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

type PayoutProvider = 'orange' | 'mtn';

export default function CashOutPage() {
    const router = useRouter();
    const { toast } = useToast();
    const appContext = React.useContext(AppContext);

    const [provider, setProvider] = React.useState<PayoutProvider>('orange');
    const [accountName, setAccountName] = React.useState('');
    const [accountNumber, setAccountNumber] = React.useState('');
    const [amount, setAmount] = React.useState('');
    const [currency, setCurrency] = React.useState<'gold' | 'diamond'>('gold');

    const [isLoading, setIsLoading] = React.useState(false);
    const [isSubmitted, setIsSubmitted] = React.useState(false);
    
    if (!appContext || !appContext.currentUser) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin"/></div>

    const { currentUser } = appContext;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const payoutAmount = parseInt(amount, 10);
        if (isNaN(payoutAmount) || payoutAmount <= 0) {
            toast({ variant: 'destructive', title: 'Invalid Amount' });
            return;
        }
        
        if (!accountName || !accountNumber) {
            toast({ variant: 'destructive', title: 'Please provide account details.' });
            return;
        }

        if (payoutAmount > (currentUser.creatorBalance?.[currency] || 0)) {
            toast({ variant: 'destructive', title: `Insufficient ${currency} balance for payout.` });
            return;
        }

        setIsLoading(true);
        try {
            await requestPayoutVerification({
                userId: currentUser.id,
                userEmail: currentUser.email,
                amount: payoutAmount,
                currency,
                provider,
                accountName,
                accountNumber,
            });
            setIsSubmitted(true);
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Request Failed', description: error.message });
        } finally {
            setIsLoading(false);
        }
    };
    
    if (isSubmitted) {
        return (
            <div className="container mx-auto max-w-lg py-12 text-center">
                <Card>
                    <CardHeader>
                        <div className="mx-auto bg-green-100 p-3 rounded-full w-fit mb-4">
                            <CheckCircle className="h-10 w-10 text-green-600"/>
                        </div>
                        <CardTitle>Check Your Email</CardTitle>
                        <CardDescription>
                            A verification link has been sent to your email. Please click the link within 1 minute to confirm your payout request.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button onClick={() => router.push('/dashboard')}>Back to Dashboard</Button>
                    </CardContent>
                </Card>
            </div>
        )
    }

    return (
        <div className="container mx-auto max-w-lg py-6">
            <header className="mb-6 flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => router.back()}>
                    <ArrowLeft />
                </Button>
                <h1 className="font-headline text-3xl font-bold">Request Payout</h1>
            </header>
            <Card>
                <form onSubmit={handleSubmit}>
                    <CardHeader>
                        <CardTitle>Cash Out Your Earnings</CardTitle>
                        <CardDescription>Transfer your creator balance to your mobile money account. A 10% platform fee applies.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <Alert>
                            <AlertTitle>Creator Balance</AlertTitle>
                            <AlertDescription className="flex justify-around">
                                <span>{currentUser.creatorBalance?.gold || 0} 🪙 Gold</span>
                                <span>{currentUser.creatorBalance?.diamonds || 0} 💎 Diamonds</span>
                            </AlertDescription>
                        </Alert>
                        <div className="grid grid-cols-3 gap-4">
                            <div className="col-span-2 space-y-2">
                                <Label htmlFor="amount">Amount</Label>
                                <Input id="amount" type="number" value={amount} onChange={e => setAmount(e.target.value)} required />
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="currency">Currency</Label>
                                <Select value={currency} onValueChange={(v) => setCurrency(v as any)}>
                                    <SelectTrigger id="currency"><SelectValue/></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="gold">Gold</SelectItem>
                                        <SelectItem value="diamond">Diamond</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="provider">Payout Provider</Label>
                            <Select value={provider} onValueChange={(v) => setProvider(v as any)}>
                                <SelectTrigger id="provider"><SelectValue/></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="orange">Orange Money</SelectItem>
                                    <SelectItem value="mtn">MTN Momo</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="accountName">Account Name</Label>
                            <Input id="accountName" value={accountName} onChange={e => setAccountName(e.target.value)} required />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="accountNumber">Account Number</Label>
                            <Input id="accountNumber" type="tel" value={accountNumber} onChange={e => setAccountNumber(e.target.value)} required />
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Button type="submit" className="w-full" disabled={isLoading}>
                            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Send className="mr-2 h-4 w-4"/>}
                            Send Confirmation Email
                        </Button>
                    </CardFooter>
                </form>
            </Card>
        </div>
    );
}
