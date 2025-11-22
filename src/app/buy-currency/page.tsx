
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
  DialogDescription,
} from '@/components/ui/dialog';

type Currency = 'gold' | 'diamond';
type PaymentMethod = 'USD' | 'LD';

interface Package {
  id: string;
  name: string;
  amount: number;
  prices: { currency: PaymentMethod; value: number; display: string }[];
  isVIP?: boolean;
}

const goldPackages: Package[] = [
  {
    id: 'gold-1',
    name: 'Regular',
    amount: 200,
    prices: [
      { currency: 'USD', value: 2.5, display: '$2.50 USD' },
      { currency: 'LD', value: 500, display: '500 LD' },
    ],
  },
  {
    id: 'gold-2',
    name: 'Hot',
    amount: 500,
    prices: [
      { currency: 'USD', value: 6, display: '$6.00 USD' },
      { currency: 'LD', value: 1200, display: '1,200 LD' },
    ],
  },
  {
    id: 'gold-3',
    name: 'VIP',
    amount: 2000,
    prices: [{ currency: 'USD', value: 24, display: '$24.00 USD' }],
    isVIP: true,
  },
];

const diamondPackages: Package[] = [
  {
    id: 'diamond-1',
    name: 'Regular',
    amount: 25,
    prices: [{ currency: 'USD', value: 15, display: '$15.00 USD' }],
  },
  {
    id: 'diamond-2',
    name: 'Hot',
    amount: 50,
    prices: [{ currency: 'USD', value: 30, display: '$30.00 USD' }],
  },
  {
    id: 'diamond-3',
    name: 'V.VIP',
    amount: 100,
    prices: [{ currency: 'USD', value: 60, display: '$60.00 USD' }],
    isVIP: true,
  },
];


export default function BuyCurrencyPage() {
  const router = useRouter();

  return (
    <div className="container mx-auto max-w-4xl py-4 sm:py-6">
      <header className="mb-6 flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft />
        </Button>
        <h1 className="font-headline text-3xl font-bold">Buy Currency</h1>
      </header>

      <Tabs defaultValue="gold" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="gold" className="gap-2">
            <span className="text-xl">🪙</span> Gold
          </TabsTrigger>
          <TabsTrigger value="diamond" className="gap-2">
            <span className="text-xl">💎</span> Diamond
          </TabsTrigger>
        </TabsList>
        <TabsContent value="gold" className="mt-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {goldPackages.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} currencyType="gold" />
            ))}
          </div>
        </TabsContent>
        <TabsContent value="diamond" className="mt-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {diamondPackages.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} currencyType="diamond" />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}


function PackageCard({ pkg, currencyType }: { pkg: Package; currencyType: Currency }) {
  const { toast } = useToast();
  const [selectedPrice, setSelectedPrice] = React.useState(pkg.prices[0]);

  const handleSelect = (price: typeof pkg.prices[0]) => {
     setSelectedPrice(price);
     toast({
         title: "Navigating to payment...",
         description: `You selected the ${pkg.name} package for ${price.display}.`,
     });
     // Here you would navigate to the next page with the selected package details
     // e.g., router.push(`/buy-currency/payment?packageId=${pkg.id}&currency=${price.currency}`);
  }

  const PurchaseButton = () => (
    <Button 
      className="w-full"
      onClick={() => handleSelect(selectedPrice)}
      variant={pkg.isVIP ? 'default' : 'secondary'}
    >
      Purchase
    </Button>
  );

  return (
    <Card className={cn("flex flex-col", pkg.isVIP && "border-primary border-2")}>
      <CardHeader className="items-center text-center">
        <CardTitle className="flex items-center gap-2">
          <span className="text-3xl">{currencyType === 'gold' ? '🪙' : '💎'}</span>
          {pkg.amount}
        </CardTitle>
        <CardDescription className={cn(pkg.isVIP && "text-primary font-semibold")}>{pkg.name}</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 text-center">
        <p className="text-3xl font-bold">
          {pkg.prices.length > 1 ? selectedPrice.display : pkg.prices[0].display}
        </p>
        {pkg.prices.length > 1 && (
            <div className="mt-4 flex justify-center gap-2">
                {pkg.prices.map(p => (
                    <Button 
                        key={p.currency}
                        variant={selectedPrice.currency === p.currency ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSelectedPrice(p)}
                    >
                        Pay in {p.currency}
                    </Button>
                ))}
            </div>
        )}
      </CardContent>
      <CardFooter>
        {pkg.prices.length > 1 ? (
           <PaymentDialog pkg={pkg} price={selectedPrice}>
             <Button className="w-full" variant={pkg.isVIP ? 'default' : 'secondary'}>Purchase</Button>
           </PaymentDialog>
        ) : (
           <PaymentDialog pkg={pkg} price={pkg.prices[0]}>
             <Button className="w-full" variant={pkg.isVIP ? 'default' : 'secondary'}>Purchase</Button>
           </PaymentDialog>
        )}
      </CardFooter>
    </Card>
  );
}


function PaymentDialog({ pkg, price, children }: { pkg: Package, price: { currency: PaymentMethod; value: number; display: string; }, children: React.ReactNode }) {
    const { toast } = useToast();
    const [screenshot, setScreenshot] = React.useState<File | null>(null);
    const [screenshotPreview, setScreenshotPreview] = React.useState<string | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setScreenshot(file);
            const reader = new FileReader();
            reader.onloadend = () => setScreenshotPreview(reader.result as string);
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = () => {
        if (!screenshot) {
            toast({ variant: 'destructive', title: "Screenshot is required" });
            return;
        }
        toast({
            title: "Purchase Submitted",
            description: "Your purchase is under review. Currency will be added within 24 hours upon confirmation.",
        });
    }

    return (
        <Dialog>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle>Complete Your Purchase</DialogTitle>
                    <DialogDescription>
                        You are purchasing the {pkg.name} package for {price.display}.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-6 py-4">
                    <div>
                        <h3 className="font-semibold mb-2">1. Send Payment</h3>
                        <p className="text-sm text-muted-foreground mb-4">
                            Choose one of the mobile money accounts below and send the exact amount.
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                            <Card className="bg-secondary/50">
                                <CardHeader>
                                    <CardTitle className="text-base text-orange-500">Orange Money</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-1">
                                    <p><strong>Name:</strong> Amos Kortu</p>
                                    <p><strong>Number:</strong> 0778451835</p>
                                </CardContent>
                            </Card>
                             <Card className="bg-secondary/50">
                                <CardHeader>
                                    <CardTitle className="text-base text-yellow-500">MTN Momo</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-1">
                                    <p><strong>Name:</strong> Kortu Joseph</p>
                                    <p><strong>Number:</strong> 0886567961</p>
                                </CardContent>
                            </Card>
                        </div>
                         <div className="mt-4 p-3 rounded-lg border border-destructive/50 bg-destructive/10 text-destructive-foreground text-xs">
                           Please send the exact amount for the package. If the amount is incorrect, your payment will not be approved.
                        </div>
                    </div>
                    <div>
                        <h3 className="font-semibold mb-2">2. Submit Proof of Payment</h3>
                         <p className="text-sm text-muted-foreground mb-2">
                           Upload a screenshot of your payment confirmation. Make sure the date, time, and payment ID are clearly visible.
                        </p>
                        <Input type="file" accept="image/*" onChange={handleFileChange} />
                         {screenshotPreview && (
                            <div className="mt-4 p-2 border rounded-lg">
                                <p className="text-xs text-muted-foreground mb-2">Screenshot Preview:</p>
                                <img src={screenshotPreview} alt="Screenshot preview" className="max-w-full rounded-md" />
                            </div>
                        )}
                    </div>
                </div>
                 <DialogClose asChild>
                    <Button onClick={handleSubmit} disabled={!screenshot}>
                        <CheckCircle className="mr-2 h-4 w-4" />
                        Submit for Review
                    </Button>
                </DialogClose>
            </DialogContent>
        </Dialog>
    )
}
