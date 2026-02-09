
'use client';

import * as React from 'react';
import { VIMoreLogo } from '@/components/icons/logo';
import { Progress } from '@/components/ui/progress';
import { NameStep } from '@/components/signup/name-step';
import { DobGenderStep } from '@/components/signup/dob-gender-step';
import { CredentialsStep } from '@/components/signup/credentials-step';
import { TermsStep } from '@/components/signup/terms-step';
import { VerificationStep } from '@/components/signup/verification-step';

export type SignupFormData = {
  name: string;
  dob?: Date;
  gender: string;
  email: string;
  password: string;
};

export default function SignupPage() {
  const [step, setStep] = React.useState(1);
  const [formData, setFormData] = React.useState<Partial<SignupFormData>>({
    gender: 'Prefer not to say',
  });

  const nextStep = () => setStep((prev) => prev + 1);
  const prevStep = () => setStep((prev) => prev - 1);
  const updateFormData = (data: Partial<SignupFormData>) => {
    setFormData((prev) => ({ ...prev, ...data }));
  };
  
  const totalSteps = 5;
  const progress = (step / totalSteps) * 100;

  const renderStep = () => {
    switch (step) {
      case 1:
        return <NameStep data={formData} updateData={updateFormData} nextStep={nextStep} />;
      case 2:
        return <DobGenderStep data={formData} updateData={updateFormData} nextStep={nextStep} prevStep={prevStep} />;
      case 3:
        return <CredentialsStep data={formData} updateData={updateFormData} nextStep={nextStep} prevStep={prevStep} />;
      case 4:
        return <TermsStep data={formData as SignupFormData} nextStep={nextStep} prevStep={prevStep} />;
      case 5:
        return <VerificationStep email={formData.email || ''} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4">
      <div className="absolute top-8 flex items-center gap-2">
        <VIMoreLogo className="h-8 w-8" />
        <h1 className="font-headline text-2xl font-bold tracking-tighter text-primary">VIMore</h1>
      </div>
      <div className="w-full max-w-sm space-y-6">
        {step < totalSteps && <Progress value={progress} className="[&>div]:bg-primary" />}
        {renderStep()}
      </div>
      <p className="absolute bottom-8 text-sm text-muted-foreground">
        From Media Tech Liberia
      </p>
    </div>
  );
}
