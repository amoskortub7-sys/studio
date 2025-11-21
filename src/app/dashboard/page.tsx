
'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
} from 'recharts';
import {
  ArrowUp,
  ArrowDown,
  TrendingUp,
  Users,
  Eye,
  Video,
  CheckCircle,
  MessageSquare,
  Gift,
  Lightbulb,
  Loader2,
  BookOpen,
  Music,
  Hash,
} from 'lucide-react';
import { mockCreatorAnalytics, mockUsers, mockTrendingItems, CreatorAnalyticsData, GuideArticleContent } from '@/lib/data';
import { formatNumber, cn } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { generatePostSuggestions } from '@/ai/flows/generate-post-suggestions';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import Link from 'next/link';

type MetricKey = keyof Omit<CreatorAnalyticsData, 'date'>;

const metricDetails: Record<MetricKey, { label: string; icon: React.ElementType }> = {
  views: { label: 'Views', icon: Eye },
  threeSecondViews: { label: '3s Video Views', icon: Video },
  interactions: { label: 'Interactions', icon: TrendingUp },
  followerChange: { label: 'Net Followers', icon: Users },
};

const guideArticles: GuideArticleContent[] = [
    { 
        id: 'guide-1',
        title: "How to Write Engaging Captions", 
        icon: BookOpen,
        content: "Start with a hook! Ask a question, share a surprising fact, or tell a short story. Use relevant hashtags to reach a wider audience. Don't forget to add a call-to-action, like 'Comment your thoughts below!' to encourage interaction."
    },
    { 
        id: 'guide-2',
        title: "5 Tips for Better Lighting", 
        icon: BookOpen,
        content: "1. Natural light is your best friend. Film near a window. \n2. Avoid harsh overhead lighting. \n3. Use a ring light for a professional look. \n4. 'Golden hour' (just after sunrise or before sunset) provides soft, warm light. \n5. If filming at night, use multiple light sources to avoid shadows."
    },
    { 
        id: 'guide-3',
        title: "Understanding Your Audience", 
        icon: BookOpen,
        content: "Check your 'Performance' tab to see which posts get the most views and interactions. Pay attention to comments and see what your followers are talking about. Don't be afraid to experiment with different content types to see what resonates!"
    },
];

export default function DashboardPage() {
  const [timeRange, setTimeRange] = React.useState<'28d' | '7d'>('28d');
  const [mainChartMetric, setMainChartMetric] = React.useState<MetricKey>('views');
  const { toast } = useToast();

  const analyticsData = React.useMemo(() => {
    const days = timeRange === '28d' ? 28 : 7;
    return mockCreatorAnalytics.slice(-days);
  }, [timeRange]);

  const previousPeriodData = React.useMemo(() => {
    const days = timeRange === '28d' ? 28 : 7;
    const startIndex = mockCreatorAnalytics.length - days * 2;
    const endIndex = mockCreatorAnalytics.length - days;
    return mockCreatorAnalytics.slice(startIndex > 0 ? startIndex : 0, endIndex > 0 ? endIndex : 0);
  }, [timeRange]);

  const summary = React.useMemo(() => {
    const currentPeriod = analyticsData.reduce(
      (acc, day) => {
        acc.views += day.views;
        acc.threeSecondViews += day.threeSecondViews;
        acc.interactions += day.interactions;
        acc.followerChange += day.followerChange;
        return acc;
      },
      { views: 0, threeSecondViews: 0, interactions: 0, followerChange: 0 }
    );

    const previousPeriod = previousPeriodData.reduce(
      (acc, day) => {
        acc.views += day.views;
        acc.threeSecondViews += day.threeSecondViews;
        acc.interactions += day.interactions;
        acc.followerChange += day.followerChange;
        return acc;
      },
      { views: 0, threeSecondViews: 0, interactions: 0, followerChange: 0 }
    );
    
    return { currentPeriod, previousPeriod };

  }, [analyticsData, previousPeriodData]);

  const getPercentageChange = (current: number, previous: number) => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous) * 100;
  };
  
  const weeklyQuests = [
    { text: 'Post a Reel this week', completed: true },
    { text: 'Collaborate with another creator', completed: false },
    { text: 'Reply to 10 comments', completed: true },
    { text: 'Try a new video effect', completed: false },
    { text: 'Go live for 5 minutes', completed: false },
  ];

  return (
    <div className="container mx-auto max-w-6xl py-4 sm:py-6">
      <header className="mb-6">
        <h1 className="font-headline text-4xl font-bold">Creator Dashboard</h1>
        <p className="mt-2 text-lg text-muted-foreground">Your performance and tools for growth.</p>
      </header>
      <Tabs defaultValue="performance" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="inspiration">Inspiration</TabsTrigger>
        </TabsList>

        <TabsContent value="performance" className="mt-6 space-y-6">
          <div className="flex justify-end">
            <Select value={timeRange} onValueChange={(val) => setTimeRange(val as '28d' | '7d')}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Time range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="28d">Last 28 days</SelectItem>
                <SelectItem value="7d">Last 7 days</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {(Object.keys(metricDetails) as MetricKey[]).map((key) => {
              const { label } = metricDetails[key];
              const value = summary.currentPeriod[key];
              const prevValue = summary.previousPeriod[key];
              const change = getPercentageChange(value, prevValue);

              return (
                <MetricCard
                  key={key}
                  label={label}
                  value={formatNumber(value)}
                  change={change}
                  metric={key}
                  isSelected={mainChartMetric === key}
                  onSelect={() => setMainChartMetric(key)}
                />
              );
            })}
          </div>
          <Card>
            <CardHeader>
              <CardTitle>{metricDetails[mainChartMetric].label} Trend</CardTitle>
            </CardHeader>
            <CardContent className="h-96">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analyticsData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(str) => new Date(str).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    style={{ fontSize: '12px' }}
                    tickMargin={10}
                  />
                  <YAxis
                    tickFormatter={(val) => formatNumber(val)}
                    style={{ fontSize: '12px' }}
                  />
                  <Tooltip
                     contentStyle={{
                        backgroundColor: "hsl(var(--background))",
                        borderColor: "hsl(var(--border))"
                     }}
                     labelFormatter={(label) => new Date(label).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                  />
                  <Line type="monotone" dataKey={mainChartMetric} name={metricDetails[mainChartMetric].label} stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="inspiration" className="mt-6 space-y-6">
            <Card className="bg-gradient-to-br from-primary/10 to-accent/10">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Lightbulb /> Get AI Post Suggestions</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground mb-4">Overcome creator's block. Get post ideas tailored to your profile.</p>
                    <AIPostSuggestions />
                </CardContent>
            </Card>

            <Accordion type="single" collapsible className="w-full" defaultValue="item-1">
                <AccordionItem value="item-1">
                    <AccordionTrigger className="text-lg font-semibold">Your Weekly Checklist</AccordionTrigger>
                    <AccordionContent>
                        <ul className="space-y-3 p-2">
                           {weeklyQuests.map((quest) => (
                               <li key={quest.text} className={cn("flex items-center gap-3 text-sm", quest.completed && "text-muted-foreground line-through")}>
                                   <CheckCircle className={cn("h-5 w-5", quest.completed ? "text-green-500" : "text-muted-foreground/50")} />
                                   <span>{quest.text}</span>
                               </li>
                           ))}
                        </ul>
                    </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-2">
                    <AccordionTrigger className="text-lg font-semibold">Creator Guide</AccordionTrigger>
                    <AccordionContent>
                        <div className="space-y-2 p-2">
                            {guideArticles.map(article => (
                                <GuideArticle key={article.id} article={article} />
                            ))}
                        </div>
                    </AccordionContent>
                </AccordionItem>
                 <AccordionItem value="item-3">
                    <AccordionTrigger className="text-lg font-semibold">Trending Content</AccordionTrigger>
                    <AccordionContent>
                       <div className="space-y-4 p-2">
                           {mockTrendingItems.map(item => (
                               <Link key={item.id} href={item.url} className="flex items-center gap-3 p-3 rounded-lg hover:bg-accent -mx-3">
                                   <div className="p-3 bg-secondary rounded-md">
                                        {item.type === 'sound' ? <Music className="h-5 w-5 text-secondary-foreground" /> : <Hash className="h-5 w-5 text-secondary-foreground" />}
                                   </div>
                                   <div>
                                       <p className="font-semibold text-sm">{item.title}</p>
                                       <p className="text-xs text-muted-foreground">{formatNumber(item.postsCount)} posts</p>
                                   </div>
                               </Link>
                           ))}
                       </div>
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        </TabsContent>

      </Tabs>
    </div>
  );
}

function MetricCard({ label, value, change, metric, isSelected, onSelect }: { label: string, value: string, change: number, metric: MetricKey, isSelected: boolean, onSelect: () => void }) {
  const isPositive = change >= 0;
  return (
    <Card 
        className={cn("cursor-pointer transition-all", isSelected && "ring-2 ring-primary bg-accent")}
        onClick={onSelect}
    >
      <CardHeader>
        <CardTitle className="text-lg font-medium flex items-center gap-2 text-muted-foreground">
          {React.createElement(metricDetails[metric].icon, {className: "h-5 w-5"})}
          {label}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-3xl font-bold">{value}</p>
        <div className={cn('flex items-center text-sm font-semibold mt-1', isPositive ? 'text-green-600' : 'text-red-600')}>
          {isPositive ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />}
          <span>{change.toFixed(1)}% vs. previous period</span>
        </div>
      </CardContent>
    </Card>
  );
}

function AIPostSuggestions() {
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
    <div>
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
    </div>
  );
}


function GuideArticle({ article }: { article: GuideArticleContent }) {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <button className="flex items-center gap-3 p-3 rounded-lg hover:bg-accent -mx-3 text-left w-full">
                    <div className="p-2 bg-secondary rounded-md">
                        <article.icon className="h-5 w-5 text-secondary-foreground" />
                    </div>
                    <p className="font-semibold text-sm">{article.title}</p>
                </button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{article.title}</DialogTitle>
                </DialogHeader>
                <p className="text-muted-foreground whitespace-pre-line">{article.content}</p>
            </DialogContent>
        </Dialog>
    )
}

    