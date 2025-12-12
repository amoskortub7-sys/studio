
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Calendar as CalendarIcon, Camera, UploadCloud } from 'lucide-react';
import { VIMoreLogo } from '@/components/icons/logo';
import { auth } from '@/lib/firebase';
import { updateUser, getUser } from '@/services/userService';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { countries } from '@/lib/countries-languages';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { createWelcomeNotification } from '@/services/notificationService';

const interestOptions = [
  "Music", "Art", "Gaming", "Travel", "Food", "Fashion", "Technology",
  "Sports", "Movies", "Books", "Photography", "Fitness"
];

const steps = [
  { id: 1, name: "Basics" },
  { id: 2, name: "Personalize" },
  { id: 3, name: "Interests" },
];

export default function CompleteProfilePage() {
  const router = useRouter();
  const { toast } = useToast();
  const [currentUser, setCurrentUser] = React.useState<any>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  
  const [currentStep, setCurrentStep] = React.useState(1);
  const [formData, setFormData] = React.useState({
    username: '',
    dob: undefined as Date | undefined,
    gender: '',
    region: '',
    bio: '',
    pronouns: '',
    website: '',
    interests: [] as string[],
  });
  
  const [avatarFile, setAvatarFile] = React.useState<File | null>(null);
  const [coverFile, setCoverFile] = React.useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = React.useState<string | null>(null);
  const [coverPreview, setCoverPreview] = React.useState<string | null>(null);

  React.useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (user) {
        const userProfile = await getUser(user.uid);
        setCurrentUser(userProfile);
        setFormData(prev => ({
          ...prev,
          username: userProfile?.username || '',
          bio: userProfile?.bio || '',
        }));
        setAvatarPreview(userProfile?.avatar.imageUrl || null);
        setCoverPreview(userProfile?.coverPhoto.imageUrl || null);
      } else {
        router.push('/login');
      }
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, [router]);
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'avatar' | 'cover') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        if (type === 'avatar') {
          setAvatarFile(file);
          setAvatarPreview(result);
        } else {
          setCoverFile(file);
          setCoverPreview(result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleInterestToggle = (interest: string) => {
    setFormData(prev => {
      const interests = prev.interests.includes(interest)
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest];
      return { ...prev, interests };
    });
  };

  const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, steps.length));
  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 1));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    setIsLoading(true);
    try {
      await updateUser(currentUser.uid, formData, avatarFile, coverFile);
      await createWelcomeNotification(currentUser.uid);
      toast({ title: 'Profile Updated!', description: 'Welcome to VIMore!' });
      router.push('/');
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Update Failed', description: error.message });
    } finally {
      setIsLoading(false);
    }
  };
  
  if (isLoading || !currentUser) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-secondary">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary p-4">
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
          <VIMoreLogo className="mx-auto h-12 w-12 mb-2" />
          <CardTitle className="text-2xl">Complete Your Profile</CardTitle>
          <CardDescription>Tell us a bit more about yourself to get started.</CardDescription>
          <div className="pt-4">
            <Progress value={(currentStep / steps.length) * 100} className="w-full" />
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {currentStep === 1 && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input id="username" name="username" value={formData.username} onChange={handleInputChange} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dob">Date of Birth</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !formData.dob && "text-muted-foreground")}>
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formData.dob ? format(formData.dob, "PPP") : <span>Pick a date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar mode="single" selected={formData.dob} onSelect={(d) => setFormData(p => ({...p, dob: d}))} fromYear={1920} toYear={new Date().getFullYear() - 13} captionLayout="dropdown-buttons" initialFocus />
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="gender">Gender</Label>
                    <Select onValueChange={(v) => setFormData(p => ({...p, gender: v}))} value={formData.gender}>
                        <SelectTrigger id="gender"><SelectValue placeholder="Select your gender" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Male">Male</SelectItem>
                            <SelectItem value="Female">Female</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                            <SelectItem value="Prefer not to say">Prefer not to say</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="region">Region</Label>
                    <Select onValueChange={(v) => setFormData(p => ({...p, region: v}))} value={formData.region}>
                        <SelectTrigger id="region"><SelectValue placeholder="Select your country" /></SelectTrigger>
                        <SelectContent>
                            {countries.map(country => (<SelectItem key={country.code} value={country.name}>{country.name}</SelectItem>))}
                        </SelectContent>
                    </Select>
                </div>
              </div>
            )}
            
            {currentStep === 2 && (
              <div className="space-y-4">
                 <div className="space-y-2">
                  <Label>Profile & Cover Photos</Label>
                   <div className="relative">
                      <label htmlFor="coverFile" className="cursor-pointer">
                        <div className="h-32 w-full rounded-lg bg-muted flex items-center justify-center border-2 border-dashed">
                          {coverPreview ? <Image src={coverPreview} alt="Cover preview" layout="fill" className="object-cover rounded-lg" /> : <div className="text-center text-muted-foreground"><UploadCloud className="mx-auto h-6 w-6"/><span>Upload Cover Photo</span></div>}
                        </div>
                      </label>
                      <input id="coverFile" type="file" accept="image/*" className="hidden" onChange={(e) => handleFileChange(e, 'cover')} />
                       <label htmlFor="avatarFile" className="cursor-pointer">
                         <div className="absolute bottom-4 left-4 h-20 w-20 rounded-full bg-muted flex items-center justify-center border-4 border-card">
                          {avatarPreview ? <Image src={avatarPreview} alt="Avatar preview" layout="fill" className="object-cover rounded-full" /> : <Camera className="h-8 w-8 text-muted-foreground"/>}
                        </div>
                       </label>
                       <input id="avatarFile" type="file" accept="image/*" className="hidden" onChange={(e) => handleFileChange(e, 'avatar')} />
                   </div>
                </div>
                <div className="space-y-2 pt-8">
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea id="bio" name="bio" placeholder="Tell us about yourself..." value={formData.bio} onChange={handleInputChange} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pronouns">Pronouns</Label>
                  <Input id="pronouns" name="pronouns" placeholder="e.g. she/her, he/him" value={formData.pronouns} onChange={handleInputChange} />
                </div>
                 <div className="space-y-2">
                  <Label htmlFor="website">Website</Label>
                  <Input id="website" name="website" placeholder="https://your-website.com" value={formData.website} onChange={handleInputChange} />
                </div>
              </div>
            )}
            
            {currentStep === 3 && (
                <div className="space-y-4">
                    <div>
                        <Label>What are you interested in?</Label>
                        <p className="text-sm text-muted-foreground">Select a few topics to personalize your feed.</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {interestOptions.map(interest => (
                            <Badge
                                key={interest}
                                variant={formData.interests.includes(interest) ? "default" : "secondary"}
                                className="cursor-pointer text-sm"
                                onClick={() => handleInterestToggle(interest)}
                            >
                                {interest}
                            </Badge>
                        ))}
                    </div>
                </div>
            )}

            <div className="flex items-center justify-between pt-4">
              <div>
                {currentStep > 1 && <Button type="button" variant="ghost" onClick={prevStep}>Back</Button>}
              </div>
              <div className="flex items-center gap-2">
                 <Button type="button" variant="link" onClick={() => router.push('/')}>Skip for Now</Button>
                {currentStep < steps.length && <Button type="button" onClick={nextStep}>Next</Button>}
                {currentStep === steps.length && (
                  <Button type="submit" disabled={isLoading}>
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Finish
                  </Button>
                )}
              </div>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
