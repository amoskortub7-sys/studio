'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import type { SignupFormData } from '@/app/signup/page';
import { useToast } from '@/hooks/use-toast';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { Calendar as CalendarIcon } from 'lucide-react';

interface StepProps {
  data: Partial<SignupFormData>;
  updateData: (data: Partial<SignupFormData>) => void;
  nextStep: () => void;
  prevStep: () => void;
}

export function DobGenderStep({ data, updateData, nextStep, prevStep }: StepProps) {
  const [dob, setDob] = React.useState<Date | undefined>(data.dob);
  const [gender, setGender] = React.useState(data.gender || 'Prefer not to say');
  const { toast } = useToast();

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dob) {
      toast({ variant: 'destructive', title: 'Please select your date of birth.' });
      return;
    }
    updateData({ dob, gender });
    nextStep();
  };

  return (
    <Card>
      <form onSubmit={handleNext}>
        <CardHeader>
          <CardTitle>A Little More About You</CardTitle>
          <CardDescription>This information helps us personalize your experience.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Date of Birth</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !dob && "text-muted-foreground")}>
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dob ? format(dob, "PPP") : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar mode="single" selected={dob} onSelect={setDob} fromYear={1920} toYear={new Date().getFullYear() - 13} captionLayout="dropdown-buttons" initialFocus />
              </PopoverContent>
            </Popover>
          </div>
          <div className="space-y-2">
            <Label>Gender</Label>
            <Select value={gender} onValueChange={setGender}>
              <SelectTrigger>
                <SelectValue placeholder="Select your gender" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Male">Male</SelectItem>
                <SelectItem value="Female">Female</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
                <SelectItem value="Prefer not to say">Prefer not to say</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
        <CardFooter className="grid grid-cols-2 gap-4">
          <Button type="button" variant="outline" onClick={prevStep}>Back</Button>
          <Button type="submit">Next</Button>
        </CardFooter>
      </form>
    </Card>
  );
}
