

'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import * as React from 'react';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { confirmPayoutVerification } from '@/services/verificationService';

export default function VerifyActionPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get('token');
    
    const [status, setStatus] = React.useState<'loading' | 'success' | 'error'>('loading');
    const [message, setMessage] = React.useState('');

    React.useEffect(() => {
        if (!token) {
            setStatus('error');
            setMessage('No verification token provided.');
            return;
        }

        const verifyToken = async () => {
            const result = await confirmPayoutVerification(token);
            if (result.success) {
                setStatus('success');
            } else {
                setStatus('error');
            }
            setMessage(result.message);
        };

        verifyToken();
    }, [token]);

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
                    <Link href="/dashboard" className="w-full">
                        <Button className="w-full" variant={status === 'error' ? 'destructive' : 'default'}>
                            Go to Dashboard
                        </Button>
                    </Link>
                </CardFooter>
            </Card>
        </div>
    );
}
