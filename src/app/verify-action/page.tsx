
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
    
    // Parameters for different flows
    const userId = searchParams.get('userId');
    const secret = searchParams.get('secret');
    const mode = searchParams.get('mode');
    const oobCode = searchParams.get('oobCode');
    
    const [status, setStatus] = React.useState<'loading' | 'success' | 'error'>('loading');
    const [title, setTitle] = React.useState('Verifying...');
    const [message, setMessage] = React.useState('Please wait while we process your verification.');

    React.useEffect(() => {
        const handleAction = async () => {
            // Appwrite's built-in email verification
            if (userId && secret) {
                try {
                    await account.updateVerification(userId, secret);
                    setStatus('success');
                    setTitle('Email Verified!');
                    setMessage('Your account is now active. You can log in.');
                } catch (error: any) {
                    setStatus('error');
                    setTitle('Verification Failed');
                    setMessage(error.message || 'The verification link may be invalid or expired.');
                }
                return;
            }
            
            // Custom flows using 'mode' and 'oobCode'
            if (mode && oobCode) {
                 try {
                    switch (mode) {
                        case 'customPayout':
                            setTitle('Verifying Payout...');
                            const result = await confirmPayoutVerification(oobCode);
                            if (result.success) {
                                setStatus('success');
                                setTitle('Payout Confirmed!');
                            } else {
                                setStatus('error');
                                setTitle('Payout Verification Failed');
                            }
                            setMessage(result.message);
                            break;
                        default:
                            setStatus('error');
                            setTitle('Invalid Action');
                            setMessage('This verification link is not valid.');
                    }
                } catch (error: any) {
                    setStatus('error');
                    setTitle('An Error Occurred');
                    setMessage(error.message || 'We could not process your request.');
                }
                return;
            }

            // No valid parameters found
            setStatus('error');
            setTitle('Invalid Link');
            setMessage('No verification details were found in the URL. The link may be incomplete.');
        };

        handleAction();
    }, [userId, secret, mode, oobCode]);

    const renderStatusContent = () => {
        switch (status) {
            case 'success':
                return (
                     <div className="flex flex-col items-center justify-center p-10 text-center">
                        <CheckCircle className="h-12 w-12 text-green-500 mb-4" />
                        <h2 className="text-2xl font-bold">{title}</h2>
                        <p className="mt-2 text-muted-foreground">{message}</p>
                    </div>
                );
            case 'error':
                 return (
                     <div className="flex flex-col items-center justify-center p-10 text-center">
                        <XCircle className="h-12 w-12 text-destructive mb-4" />
                        <h2 className="text-2xl font-bold">{title}</h2>
                        <p className="mt-2 text-muted-foreground">{message}</p>
                    </div>
                );
            case 'loading':
            default:
                return (
                    <div className="flex flex-col items-center justify-center p-10">
                        <Loader2 className="h-12 w-12 animate-spin text-primary" />
                        <p className="mt-4 text-muted-foreground">{message}</p>
                    </div>
                );
        }
    };
    
    return (
        <div className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4">
            <Card className="w-full max-w-md">
                <CardContent className="p-0">
                    {renderStatusContent()}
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
