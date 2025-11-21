
'use client';

import * as React from 'react';
import Image from 'next/image';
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
  Donut,
  PieChart,
  Pie,
  Cell,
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
  Sparkles,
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
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { generatePostSuggestions } from '@/ai/flows/generate-post-suggestions';
import { generateCreativeChallenge } from '@/ai/flows/creative-challenge';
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

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff8042', '#0088FE', '#00C49F'];

export default function DashboardPage() {
  const [timeRange, setTimeRange] = React.useState<'28d' | '7d'>('28d');
  const [mainChartMetric, setMainChartMetric] = React.useState<MetricKey>('views');
  const { toast } = useToast();

  const analyticsData = React.useMemo(() => {
    const days = timeRange === '28d' ? 28 : 7;
    return mockCreatorAnalytics.slice(-days);
  }, [timeRange]);
  
  const topPosts = React.useMemo(() => {
    return [...mockPosts].sort((a,b) => (b.likedBy.length + b.comments.length + b.shares) - (a.likedBy.length + a.comments.length + a.shares)).slice(0, 5);
  }, []);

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
          
          <div className="grid gap-6 lg:grid-cols-2">
            <AudienceCard />
            <TrafficSourceCard />
          </div>

           <div className="grid gap-6 lg:grid-cols-2">
              <TopContentCard posts={topPosts} />
              <BestTimeToPostCard />
           </div>

        </TabsContent>
        
        <TabsContent value="inspiration" className="mt-6 space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
                <AIPostSuggestionsCard />
                <AICreativeChallengeCard />
            </div>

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

function AIPostSuggestionsCard() {
    const { toast } = useToast();
    const [isLoading, setIsLoading] = React.useState(false);
    const [suggestions, setSuggestions] = React.useState<string[]>([]);
    const user = mockUsers[0];

    const handleGetSuggestions = async () => {
        setIsLoading(true);
        setSuggestions([]);
        try {
            // Use real trending data now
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


function AudienceCard() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Audience Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <div>
                    <h3 className="text-sm font-semibold text-muted-foreground mb-2">Top Locations</h3>
                    <ResponsiveContainer width="100%" height={150}>
                        <BarChart data={mockAudienceData.locations} layout="vertical" margin={{ left: 20, right: 20 }}>
                            <XAxis type="number" hide />
                            <YAxis type="category" dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} width={80} />
                            <Tooltip cursor={{fill: 'hsl(var(--accent))'}} contentStyle={{backgroundColor: "hsl(var(--background))", borderColor: "hsl(var(--border))"}} />
                            <Bar dataKey="value" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} background={{ fill: 'hsl(var(--secondary))', radius: 4 }} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
                 <div>
                    <h3 className="text-sm font-semibold text-muted-foreground mb-2">Age & Gender</h3>
                     <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={mockAudienceData.ageGender}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false}/>
                            <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                            <Tooltip contentStyle={{backgroundColor: "hsl(var(--background))", borderColor: "hsl(var(--border))"}}/>
                            <Bar dataKey="male" stackId="a" fill="#8884d8" name="Male" />
                            <Bar dataKey="female" stackId="a" fill="#82ca9d" name="Female" />
                            <Bar dataKey="other" stackId="a" fill="#ffc658" name="Other" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    )
}

function TrafficSourceCard() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Traffic Sources</CardTitle>
            </CardHeader>
            <CardContent>
                <ResponsiveContainer width="100%" height={350}>
                    <PieChart>
                        <Pie data={mockTrafficSourceData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={120} labelLine={false} label={({ cx, cy, midAngle, innerRadius, outerRadius, percent, index }) => {
                            const RADIAN = Math.PI / 180;
                            const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                            const x = cx + radius * Math.cos(-midAngle * RADIAN);
                            const y = cy + radius * Math.sin(-midAngle * RADIAN);
                            return (
                                <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" className="text-xs font-bold">
                                    {`${(percent * 100).toFixed(0)}%`}
                                </text>
                            );
                        }}>
                             {mockTrafficSourceData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke={entry.color} />
                            ))}
                        </Pie>
                        <Tooltip contentStyle={{backgroundColor: "hsl(var(--background))", borderColor: "hsl(var(--border))"}} />
                    </PieChart>
                </ResponsiveContainer>
                 <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                    {mockTrafficSourceData.map((entry, index) => (
                        <div key={`legend-${index}`} className="flex items-center gap-2">
                            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                            <span>{entry.name}</span>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}

function TopContentCard({ posts }: { posts: (typeof mockPosts) }) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Top Content</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {posts.map(post => (
                        <Link key={post.id} href="#" className="flex items-center gap-4 group">
                           {post.images?.[0] ? (
                                <Image src={post.images[0].imageUrl} alt="Post image" width={64} height={64} className="rounded-md object-cover w-16 h-16 shrink-0" />
                           ) : post.video ? (
                                <div className="w-16 h-16 rounded-md bg-secondary flex items-center justify-center shrink-0">
                                    <Video className="w-6 h-6 text-muted-foreground" />
                                </div>
                           ) : (
                                <div className="w-16 h-16 rounded-md bg-secondary flex items-center justify-center shrink-0">
                                    <MessageSquare className="w-6 h-6 text-muted-foreground" />
                                </div>
                           )}
                           <div className="flex-1 overflow-hidden">
                               <p className="font-semibold truncate group-hover:underline">{post.content || 'Media Post'}</p>
                               <p className="text-sm text-muted-foreground">{formatNumber(post.likedBy.length + post.comments.length)} interactions</p>
                           </div>
                        </Link>
                    ))}
                </div>
            </CardContent>
        </Card>
    )
}

function BestTimeToPostCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Best Times to Post</CardTitle>
        <DialogDescription>Follower activity based on the last 28 days.</DialogDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-8 gap-1 text-xs text-center font-mono text-muted-foreground">
          <div />
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => <div key={day}>{day}</div>)}

          {mockHeatmapData.map((row, rowIndex) => (
            <React.Fragment key={rowIndex}>
              <div className="flex items-center">{row.time}</div>
              {row.activity.map((activity, dayIndex) => (
                <Tooltip key={dayIndex}>
                   <TooltipTrigger asChild>
                    <div
                      className="aspect-square rounded-sm"
                      style={{ 
                          backgroundColor: `hsl(var(--primary))`,
                          opacity: activity / 100,
                      }}
                    />
                   </TooltipTrigger>
                   <TooltipContent>
                       <p>{activity}% activity</p>
                   </TooltipContent>
                </Tooltip>
              ))}
            </React.Fragment>
          ))}
        </div>
        <div className="flex items-center gap-4 text-xs mt-4 text-muted-foreground justify-end">
            <span>Less active</span>
            <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-sm bg-primary opacity-20"/>
                <div className="w-3 h-3 rounded-sm bg-primary opacity-40"/>
                <div className="w-3 h-3 rounded-sm bg-primary opacity-60"/>
                <div className="w-3 h-3 rounded-sm bg-primary opacity-80"/>
                <div className="w-3 h-3 rounded-sm bg-primary opacity-100"/>
            </div>
            <span>More active</span>
        </div>
      </CardContent>
    </Card>
  )
}
