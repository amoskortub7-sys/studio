
'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import * as React from 'react';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { confirmPayoutVerification } from '@/services/verificationService';
import { account } from '@/lib/appwrite';

export default function VerifyActionPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    // Appwrite verification params
    const userId = searchParams.get('userId');
    const secret = searchParams.get('secret');
    
    // Legacy Firebase params
    const oobCode = searchParams.get('oobCode');
    const mode = searchParams.get('mode');
    
    const [status, setStatus] = React.useState<'loading' | 'success' | 'error'>('loading');
    const [message, setMessage] = React.useState('');

    React.useEffect(() => {
        const handleAction = async () => {
            // New Appwrite email verification flow
            if (userId && secret) {
                try {
                    await account.updateVerification(userId, secret);
                    setStatus('success');
                    setMessage('Your email has been successfully verified! You can now log in.');
                } catch (error: any) {
                    setStatus('error');
                    setMessage(error.message || 'An unknown error occurred during email verification.');
                }
                return;
            }
            
            // Legacy/custom flows
            if (!oobCode || !mode) {
                setStatus('error');
                setMessage('No verification code or mode provided.');
                return;
            }

            try {
                switch (mode) {
                    case 'customPayout':
                        const result = await confirmPayoutVerification(oobCode);
                        if (result.success) {
                            setStatus('success');
                        } else {
                            setStatus('error');
                        }
                        setMessage(result.message);
                        break;
                    default:
                        setStatus('error');
                        setMessage('Invalid or outdated action type.');
                }
            } catch (error: any) {
                setStatus('error');
                setMessage(error.message || 'An unknown error occurred.');
            }
        };

        handleAction();
    }, [oobCode, mode, userId, secret]);

    const renderContent = () => {
        switch (status) {
            case 'loading':
                return (
                    <div className="flex flex-col items-center justify-center p-10">
                        <Loader2 className="h-12 w-12 animate-spin text-primary" />
                        <p className="mt-4 text-muted-foreground">Verifying your request...</p>
                    </div>
                );
            case 'success':
                return (
                    <div className="flex flex-col items-center justify-center p-10 text-center">
                        <CheckCircle className="h-12 w-12 text-green-500 mb-4" />
                        <CardTitle>Verification Successful</CardTitle>
                        <CardDescription className="mt-2">{message}</CardDescription>
                    </div>
                );
            case 'error':
                 return (
                    <div className="flex flex-col items-center justify-center p-10 text-center">
                        <XCircle className="h-12 w-12 text-destructive mb-4" />
                        <CardTitle>Verification Failed</CardTitle>
                        <CardDescription className="mt-2">{message}</CardDescription>
                    </div>
                );
        }
    };
    
    return (
        <div className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4">
            <Card className="w-full max-w-md">
                <CardContent className="p-0">
                    {renderContent()}
                </CardContent>
                <CardFooter>
                    <Link href="/login" className="w-full">
                        <Button className="w-full">
                            {status === 'success' ? 'Go to Login' : 'Back to Safety'}
                        </Button>
                    </Link>
                </CardFooter>
            </Card>
        </div>
    );
}
