
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  ArrowLeft,
  ArrowRight,
  TrendingUp,
  Users,
  Eye,
  Video,
  CheckCircle,
  Lightbulb,
  Loader2,
  BookOpen,
  Music,
  Hash,
  Sparkles,
  ChevronRight,
  BarChart3,
} from 'lucide-react';
import { mockCreatorAnalytics, mockUsers, mockTrendingItems, CreatorAnalyticsData, GuideArticleContent, mockPosts, mockAudienceData, mockTrafficSourceData, mockHeatmapData } from '@/lib/data';
import { formatNumber, cn } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { generatePostSuggestions } from '@/ai/flows/generate-post-suggestions';
import { generateCreativeChallenge } from '@/ai/flows/creative-challenge';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import Link from 'next/link';
import { UserAvatar } from '@/components/user-avatar';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

const navItems = ["Home", "Insights", "Content", "Engagement"];

export default function DashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = React.useState('Home');
  const currentUser = mockUsers[0];

  const analyticsData = React.useMemo(() => {
    return mockCreatorAnalytics.slice(-28);
  }, []);

  const summary = React.useMemo(() => {
    return analyticsData.reduce(
      (acc, day) => {
        acc.views += day.views;
        acc.threeSecondViews += day.threeSecondViews;
        acc.interactions += day.interactions;
        acc.followerChange += day.followerChange;
        return acc;
      },
      { views: 0, threeSecondViews: 0, interactions: 0, followerChange: 0 }
    );
  }, [analyticsData]);

  return (
    <div className="bg-background min-h-screen">
      <header className="sticky top-0 z-10 flex items-center gap-4 border-b bg-background p-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft />
        </Button>
        <h1 className="text-xl font-bold">Dashboard</h1>
      </header>
      
      <main className="p-4 space-y-6">
        <ScrollArea className="w-full whitespace-nowrap">
            <div className="flex gap-2 pb-2">
                {navItems.map(item => (
                    <Button 
                        key={item}
                        variant={activeTab === item ? 'default' : 'secondary'}
                        className="rounded-full"
                        onClick={() => setActiveTab(item)}
                    >
                        {item}
                    </Button>
                ))}
            </div>
            <ScrollBar orientation="horizontal" />
        </ScrollArea>

        <Card className="shadow-none border-0 bg-transparent">
            <CardContent className="p-0 flex items-center gap-4">
                <UserAvatar user={currentUser} className="h-14 w-14" />
                <div className="flex-1">
                    <p className="font-bold text-lg">{currentUser.name}</p>
                    <p className="text-sm text-muted-foreground">
                        {formatNumber(currentUser.followers)} followers • Weekly progress • Complete
                    </p>
                    <Progress value={100} className="h-2 mt-2" />
                </div>
            </CardContent>
        </Card>

        <section>
            <h2 className="text-xl font-bold mb-2">Next steps</h2>
            <Card>
                <CardContent className="p-4 flex items-center gap-4">
                    <div className="bg-secondary p-3 rounded-full">
                        <BarChart3 className="h-6 w-6 text-secondary-foreground" />
                    </div>
                    <div className="flex-1">
                        <h3 className="font-bold">Recognize your newest top fans</h3>
                        <p className="text-sm text-muted-foreground">You have new top fans. Mentioning them to show appreciation can help engagement.</p>
                    </div>
                    <ChevronRight className="text-muted-foreground" />
                </CardContent>
            </Card>
        </section>
        
        <section>
            <div className="flex justify-between items-center mb-2">
                <h2 className="text-xl font-bold">Insights</h2>
                <Button variant="link" className="text-sm">See all</Button>
            </div>
            <p className="text-sm text-muted-foreground mb-4">Last 28 days</p>
            <Card>
                <CardContent className="p-4 grid grid-cols-2 gap-y-6 gap-x-4">
                   <InsightMetric label="Views" value={formatNumber(summary.views)} />
                   <InsightMetric label="3-second reel views" value={formatNumber(summary.threeSecondViews)} />
                   <InsightMetric label="Engagement" value={formatNumber(summary.interactions)} />
                   <InsightMetric label="Net followers" value={formatNumber(summary.followerChange)} />
                </CardContent>
            </Card>
        </section>
        
        <Separator />

        {/* Previous dashboard components can be added here as needed, wrapped in sections */}
        <section>
             <h2 className="text-xl font-bold mb-2">Inspiration Tools</h2>
             <div className="grid gap-6 lg:grid-cols-2">
                <AIPostSuggestionsCard />
                <AICreativeChallengeCard />
            </div>
        </section>

      </main>
    </div>
  );
}


function InsightMetric({ label, value }: { label: string, value: string | number }) {
    return (
        <div>
            <p className="text-sm font-medium text-muted-foreground">{label}</p>
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-xs text-muted-foreground">from previous 28 days</p>
        </div>
    )
}

function AIPostSuggestionsCard() {
    const { toast } = useToast();
    const [isLoading, setIsLoading] = React.useState(false);
    const [suggestions, setSuggestions] = React.useState<string[]>([]);
    const user = mockUsers[0];

    const handleGetSuggestions = async () => {
        setIsLoading(true);
        setSuggestions([]);
        try {
            const trendingTopics = mockTrendingItems.map(item => `${item.type}: ${item.title}`).join(', ');
            const result = await generatePostSuggestions({
                interests: user.bio,
                trendingNews: trendingTopics,
            });
            setSuggestions(result.suggestions);
        } catch (error) {
            console.error(error);
            toast({
                variant: 'destructive',
                title: 'Error generating suggestions',
                description: 'Could not connect to the AI service. Please try again later.'
            });
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <Card className="bg-gradient-to-br from-primary/10 to-accent/10">
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Lightbulb /> Get AI Post Suggestions</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground mb-4">Overcome creator's block. Get post ideas tailored to your profile and current trends.</p>
                <Button onClick={handleGetSuggestions} disabled={isLoading}>
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Generate Ideas
                </Button>

                {suggestions.length > 0 && (
                    <div className="mt-4 space-y-2">
                        <h4 className="font-semibold">Here are a few ideas for you:</h4>
                        <ul className="list-disc pl-5 space-y-1 text-sm">
                            {suggestions.map((suggestion, index) => (
                                <li key={index}>{suggestion}</li>
                            ))}
                        </ul>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}

function AICreativeChallengeCard() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = React.useState(false);
  const [challenge, setChallenge] = React.useState<string>('');
  const user = mockUsers[0];

  const handleGetChallenge = async () => {
    setIsLoading(true);
    setChallenge('');
    try {
      const result = await generateCreativeChallenge({ interests: user.bio });
      setChallenge(result.challenge);
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Error Generating Challenge',
        description: 'Could not connect to the AI service. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Sparkles /> Creative Challenge</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground mb-4">Spark your creativity with a unique challenge generated just for you.</p>
        <Button onClick={handleGetChallenge} disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          New Challenge
        </Button>
        {challenge && (
          <div className="mt-4 rounded-md bg-accent p-4 text-center">
            <p className="font-semibold italic">"{challenge}"</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
