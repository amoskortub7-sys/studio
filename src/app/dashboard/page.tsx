'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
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
  ChevronRight,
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
  BarChart3,
  RefreshCw,
  Award,
  Users2,
  VideoIcon,
  MessageCircle,
  Repeat,
  Heart,
  Calendar,
  Crown,
  Star,
  Zap,
  Check,
  Megaphone,
  Diamond,
  Gift,
  MoreVertical,
  Banknote,
  Info,
  BadgeHelp,
} from 'lucide-react';
import { mockCreatorAnalytics, mockUsers, mockTrendingItems, type CreatorAnalyticsData, type GuideArticleContent, mockPosts, mockAudienceData, mockTrafficSourceData, mockHeatmapData, type Challenge, type Badge as BadgeType, mockBadges, type User, type Earning, type Post, allMockSongs } from '@/lib/data';
import { formatNumber, cn, isTippingEligible } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { generatePostSuggestions } from '@/ai/flows/generate-post-suggestions';
import { generateCreativeChallenge } from '@/ai/flows/generate-creative-challenge';
import { generateWeeklyChallenges } from '@/ai/flows/generate-weekly-challenges';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import Link from 'next/link';
import { UserAvatar } from '@/components/user-avatar';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from '@/components/ui/chart';
import { PostCard } from '@/components/post-card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { getWeek, differenceInDays, format } from 'date-fns';
import { Tooltip as UiTooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { motion, AnimatePresence } from 'framer-motion';
import { CreatePostForm } from '@/components/create-post-form';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { useIsMobile } from '@/hooks/use-mobile';
import { getEarnings } from '@/services/monetizationService';


const navItems = ["Home", "Insights", "Content", "Engagement", "Earnings"];

const initialChallenges: Challenge[] = [
    { id: 'c1', text: 'Post a Reel this week', isCompleted: false },
    { id: 'c2', text: 'Collaborate with another creator', isCompleted: false },
    { id: 'c3', text: 'Reply to 10 comments', isCompleted: false },
    { id: 'c4', text: 'Go live for 5 minutes', isCompleted: true },
];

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
  
  const topPosts = React.useMemo(() => {
    return mockPosts
      .filter(p => p.author.id === currentUser.id)
      .sort((a, b) => ((a.reactions?.length ?? 0) + a.comments.length) - ((b.reactions?.length ?? 0) + b.comments.length))
      .slice(0, 5);
  }, [currentUser.id]);
  
  // For simulation, let's say top fans are the first few users who are not the creator
  const topFans = mockUsers.filter(u => u.id !== currentUser.id).slice(0, 3);

  const renderContent = () => {
    switch(activeTab) {
      case 'Home':
        return (
          <>
            <Card className="shadow-none border-0 bg-transparent">
                <CardContent className="p-0 flex items-center gap-4">
                    <UserAvatar user={currentUser} className="h-14 w-14" />
                    <div className="flex-1">
                        <p className="font-bold text-lg">{currentUser.name}</p>
                        <p className="text-sm text-muted-foreground">
                            {formatNumber(currentUser.followers)} followers • Weekly progress
                        </p>
                         <WeeklyProgress challenges={initialChallenges} />
                    </div>
                </CardContent>
            </Card>

            <WeeklyChecklistCard />
            
            <Accordion type="single" collapsible defaultValue="badges">
              <AccordionItem value="badges">
                <AccordionTrigger className="text-xl font-bold">Badges</AccordionTrigger>
                <AccordionContent className="pt-4">
                  <BadgesCard />
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="inspiration">
                <AccordionTrigger className="text-xl font-bold">Inspiration Tools</AccordionTrigger>
                <AccordionContent className="pt-4 space-y-4">
                  <AIPostSuggestionsCard />
                  <AICreativeChallengeCard />
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="guide">
                <AccordionTrigger className="text-xl font-bold">Creator Guide</AccordionTrigger>
                <AccordionContent className="pt-4">
                  <div className="space-y-1">
                    {guideArticles.map(article => <GuideArticle key={article.id} article={article} />)}
                  </div>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="trending">
                <AccordionTrigger className="text-xl font-bold">Trending Content</AccordionTrigger>
                <AccordionContent className="pt-4">
                  <TrendingContentCard />
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </>
        )
      case 'Insights':
        return (
           <section>
            <div className="flex justify-between items-center mb-2">
                <h2 className="text-xl font-bold">Insights</h2>
                <Select defaultValue="28">
                    <SelectTrigger className="w-[120px]">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="7">Last 7 days</SelectItem>
                        <SelectItem value="28">Last 28 days</SelectItem>
                        <SelectItem value="90">Last 90 days</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <Card>
                <CardContent className="p-4 grid grid-cols-2 gap-y-6 gap-x-4">
                   <InsightMetric label="Views" value={formatNumber(summary.views)} />
                   <InsightMetric label="3-second reel views" value={formatNumber(summary.threeSecondViews)} />
                   <InsightMetric label="Engagement" value={formatNumber(summary.interactions)} />
                   <InsightMetric label="Net followers" value={formatNumber(summary.followerChange)} />
                </CardContent>
            </Card>
            <AudienceBreakdownCard />
            <TrafficSourcesCard />
            <BestTimeToPostCard />
        </section>
        );
      case 'Content':
        return (
          <section>
            <h2 className="text-xl font-bold mb-4">Top Content</h2>
            <div className="space-y-4">
              {topPosts.map(post => <PostCard key={post.id} post={post} onBoostPost={()=>{}} />)}
            </div>
          </section>
        );
      case 'Engagement':
         return (
             <section className="space-y-6">
                <h2 className="text-xl font-bold">Engagement</h2>
                <TopFansCard topFans={topFans} creator={currentUser}/>
            </section>
         )
      case 'Earnings':
          return <EarningsDashboard user={currentUser} />;
      default:
        return null;
    }
  }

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
        
        {renderContent()}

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

function AudienceBreakdownCard() {
  const chartConfig = {
    male: { label: 'Male', color: 'hsl(var(--chart-1))' },
    female: { label: 'Female', color: 'hsl(var(--chart-2))' },
    other: { label: 'Other', color: 'hsl(var(--chart-3))' },
  } satisfies import('@/components/ui/chart').ChartConfig;

  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle>Audience Breakdown</CardTitle>
        <CardDescription>Demographics of your followers</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h3 className="font-semibold mb-2 text-sm">Top Locations</h3>
          <div className="space-y-2">
            {mockAudienceData.locations.map(loc => (
              <div key={loc.name}>
                <div className="flex justify-between text-xs mb-1">
                  <span>{loc.name}</span>
                  <span>{loc.value}%</span>
                </div>
                <Progress value={loc.value} className="h-2" />
              </div>
            ))}
          </div>
        </div>
        <div>
            <h3 className="font-semibold mb-2 text-sm">Age & Gender</h3>
             <ChartContainer config={chartConfig} className="h-[150px] w-full">
                <BarChart data={mockAudienceData.ageGender} layout="vertical" margin={{ left: -20, right: 20 }}>
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" tickLine={false} axisLine={false} tickMargin={10} />
                    <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                    <Bar dataKey="female" stackId="a" fill="var(--color-female)" radius={[0, 4, 4, 0]}/>
                    <Bar dataKey="male" stackId="a" fill="var(--color-male)" />
                    <Bar dataKey="other" stackId="a" fill="var(--color-other)" radius={[4, 0, 0, 4]} />
                </BarChart>
            </ChartContainer>
        </div>
      </CardContent>
    </Card>
  );
}

function TrafficSourcesCard() {
    const chartConfig = {
        views: { label: "Views" },
        ...Object.fromEntries(mockTrafficSourceData.map((d, i) => [d.name.replace(/\s+/g, ''), { label: d.name, color: `hsl(var(--chart-${i+1}))` }]))
    } satisfies import('@/components/ui/chart').ChartConfig;
    
    return (
        <Card className="mt-6">
            <CardHeader>
                <CardTitle>Traffic Sources</CardTitle>
                <CardDescription>Where your views came from in the last 28 days</CardDescription>
            </CardHeader>
            <CardContent>
                 <ChartContainer
                    config={chartConfig}
                    className="mx-auto aspect-square h-[250px]"
                >
                    <PieChart>
                         <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                        <Pie
                            data={mockTrafficSourceData}
                            dataKey="value"
                            nameKey="name"
                            innerRadius={60}
                        />
                         <ChartLegend content={<ChartLegendContent nameKey="name" className="flex-wrap" />} />
                    </PieChart>
                </ChartContainer>
            </CardContent>
        </Card>
    )
}

function BestTimeToPostCard() {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const times = ['12AM', '3AM', '6AM', '9AM', '12PM', '3PM', '6PM', '9PM'];

  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle>Best Times to Post</CardTitle>
        <CardDescription>Follower activity in the last 28 days. Darker means more activity.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-8 gap-1">
          <div />
          {days.map(day => (
            <div key={day} className="text-center text-xs font-bold text-muted-foreground">{day}</div>
          ))}
          {times.map((time, timeIndex) => (
            <React.Fragment key={time}>
              <div className="text-xs text-muted-foreground text-right">{time}</div>
              {days.map((_, dayIndex) => {
                const activity = mockHeatmapData[timeIndex].activity[dayIndex];
                return (
                  <div
                    key={`${dayIndex}-${timeIndex}`}
                    className="h-8 rounded-sm"
                    style={{ backgroundColor: `hsl(var(--primary) / ${activity / 100})` }}
                  />
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

const guideArticles: GuideArticleContent[] = [
    {id: 'g1', icon: BookOpen, title: 'How to Write Engaging Captions', content: '...'},
    {id: 'g2', icon: Video, title: '5 Tips for Better Lighting', content: '...'},
    {id: 'g3', icon: Users, title: 'Understanding Your Audience', content: '...'},
];

function GuideArticle({ article }: { article: GuideArticleContent }) {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <button className="flex items-center gap-3 p-3 rounded-lg hover:bg-accent -mx-3 text-left w-full">
                    <div className="p-2 bg-secondary rounded-md">
                        <article.icon className="h-5 w-5 text-secondary-foreground" />
                    </div>
                    <span className="font-semibold">{article.title}</span>
                    <ChevronRight className="h-5 w-5 text-muted-foreground ml-auto" />
                </button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{article.title}</DialogTitle>
                </DialogHeader>
                <div className="prose prose-sm dark:prose-invert mt-4">
                    <p>This is placeholder content for the article. In a real application, this would contain detailed tips and best practices for creators.</p>
                    <ul>
                        <li>Tip 1: Be authentic and show your personality.</li>
                        <li>Tip 2: Use relevant hashtags to increase discoverability.</li>
                        <li>Tip 3: Ask questions to encourage comments and engagement.</li>
                    </ul>
                </div>
            </DialogContent>
        </Dialog>
    );
}

function TrendingContentCard() {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><TrendingUp /> Trending Now</CardTitle>
            </CardHeader>
            <CardContent>
                 <div className="space-y-4">
                    {mockTrendingItems.map(item => (
                        <Link href={item.url} key={item.id}>
                            <div className="flex items-center gap-3 p-2 -m-2 rounded-lg hover:bg-accent">
                                <div className="p-2 bg-secondary rounded-md">
                                    {item.type === 'sound' ? <Music className="h-5 w-5 text-secondary-foreground"/> : <Hash className="h-5 w-5 text-secondary-foreground" />}
                                </div>
                                <div className="flex-1">
                                    <p className="font-semibold">{item.title}</p>
                                    <p className="text-sm text-muted-foreground">{formatNumber(item.postsCount)} posts</p>
                                </div>
                                <ChevronRight className="h-5 w-5 text-muted-foreground"/>
                            </div>
                        </Link>
                    ))}
                </div>
            </CardContent>
        </Card>
    )
}

function WeeklyProgress({ challenges }: { challenges: Challenge[] }) {
    const completedCount = challenges.filter(c => c.isCompleted).length;
    const totalCount = challenges.length;
    const progressPercentage = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

    return (
      <div>
        <Progress value={progressPercentage} className="h-2 mt-2" />
        <p className="text-xs text-muted-foreground mt-1">{completedCount} of {totalCount} completed</p>
      </div>
    );
}

function WeeklyChecklistCard() {
  const [challenges, setChallenges] = React.useState<Challenge[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const currentUser = mockUsers[0];
  const { toast } = useToast();

  React.useEffect(() => {
    const getPerformanceTier = () => {
        if (currentUser.followers < 1000) return 'Newbie';
        if (currentUser.followers < 10000) return 'Growing';
        return 'Pro';
    };

    const fetchChallenges = async () => {
      setIsLoading(true);
      try {
        const tier = getPerformanceTier();
        const weekSeed = `${new Date().getFullYear()}-W${getWeek(new Date())}`;

        const result = await generateWeeklyChallenges({ 
            performanceTier: tier,
            weekSeed,
        });

        const newChallenges = result.challenges.map((text, i) => ({
          id: `ai-challenge-${Date.now()}-${i}`,
          text,
          isCompleted: false,
        }));
        setChallenges(newChallenges);
      } catch (error) {
        console.error(error);
        toast({
          variant: 'destructive',
          title: 'Error Generating Challenges',
          description: 'Could not connect to the AI service. Please try again later.',
        });
        setChallenges(initialChallenges); // Fallback to initial mock data on error
      } finally {
        setIsLoading(false);
      }
    };

    fetchChallenges();
  }, [currentUser.followers, toast]);

  // Simulate automatic completion of challenges
  React.useEffect(() => {
    if (challenges.length > 0 && !isLoading) {
      const timers: NodeJS.Timeout[] = [];
      
      // Simulate completing the first challenge after 3 seconds
      timers.push(setTimeout(() => {
        setChallenges(prev => 
            prev.map((c, i) => i === 0 ? { ...c, isCompleted: true } : c)
        );
      }, 3000));
      
      // Simulate completing a second challenge after 5 seconds
      if (challenges.length > 1) {
        timers.push(setTimeout(() => {
          setChallenges(prev => 
              prev.map((c, i) => i === 1 ? { ...c, isCompleted: true } : c)
          );
        }, 5000));
      }

      return () => timers.forEach(clearTimeout);
    }
  }, [challenges.length, isLoading]);
  
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2"><CheckCircle /> Weekly Checklist</CardTitle>
        <p className="text-sm text-muted-foreground">Refreshes every Monday</p>
      </CardHeader>
      <CardContent>
        {isLoading ? (
            <div className="space-y-3">
                <div className="h-5 w-3/4 animate-pulse rounded-md bg-muted" />
                <div className="h-5 w-1/2 animate-pulse rounded-md bg-muted" />
                <div className="h-5 w-2/3 animate-pulse rounded-md bg-muted" />
                <div className="h-5 w-3/5 animate-pulse rounded-md bg-muted" />
            </div>
        ) : (
            <div className="space-y-3">
              {challenges.map(challenge => (
                <div key={challenge.id} className="flex items-center space-x-3">
                  <div className="flex h-5 w-5 items-center justify-center rounded-sm border border-primary">
                    <AnimatePresence>
                      {challenge.isCompleted && (
                        <motion.div
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <Check className="h-4 w-4 text-primary" />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <label
                    className={cn(
                      "text-sm font-medium leading-none transition-colors",
                      challenge.isCompleted && "text-muted-foreground line-through"
                    )}
                  >
                    {challenge.text}
                  </label>
                </div>
              ))}
            </div>
        )}
      </CardContent>
    </Card>
  );
}

const badgeIcons = {
    'Creator I': Users2,
    'Creator II': Crown,
    'Creator III': Star,
    'Collaborator': Users,
    'Trendsetter': Zap,
    'Engager': MessageCircle,
    'Power Poster': Calendar,
    'Reel Rookie': VideoIcon,
    'Reel Pro': Video,
    'Loyal': Heart,
};

function BadgesCard() {
    const badges = mockBadges;

    return (
        <Card>
            <CardHeader>
                <CardTitle>Your Badges</CardTitle>
                <CardDescription>Celebrate your creator milestones.</CardDescription>
            </CardHeader>
            <CardContent>
                <TooltipProvider>
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
                        {badges.map(badge => {
                            const Icon = badgeIcons[badge.title as keyof typeof badgeIcons] || Award;
                            const isUnlocked = badge.progress >= 100;
                            return (
                                <UiTooltip key={badge.id}>
                                    <TooltipTrigger asChild>
                                        <div className="flex flex-col items-center gap-2 text-center">
                                            <div className={cn(
                                                "relative flex h-20 w-20 items-center justify-center rounded-full border-4 bg-secondary",
                                                isUnlocked ? "border-amber-400" : "border-muted"
                                            )}>
                                                <Icon className={cn("h-10 w-10", isUnlocked ? "text-amber-500" : "text-muted-foreground")} />
                                                {!isUnlocked && <div className="absolute inset-0 rounded-full bg-black/40" />}
                                            </div>
                                            <p className={cn("text-xs font-semibold", !isUnlocked && "text-muted-foreground")}>{badge.title}</p>
                                        </div>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p className="font-bold">{badge.title}</p>
                                        <p className="text-sm text-muted-foreground">{badge.description}</p>
                                        <Progress value={badge.progress} className="h-2 mt-2" />
                                    </TooltipContent>
                                </UiTooltip>
                            )
                        })}
                    </div>
                </TooltipProvider>
            </CardContent>
        </Card>
    );
}

function TopFansCard({ topFans, creator }: { topFans: User[], creator: User }) {
  const [isMentionOpen, setIsMentionOpen] = React.useState(false);
  const isMobile = useIsMobile();
  
  const initialContent = `Huge thanks to my top fans ${topFans.map(f => `@${f.username}`).join(', ')} for all the support! 🚀`;

  const MentionTriggerButton = (
    <Button variant="outline">
      <Megaphone className="mr-2 h-4 w-4" />
      Mention Top Fans
    </Button>
  );

  const MentionContent = (
    <CreatePostForm 
      user={creator} 
      onPostCreated={() => setIsMentionOpen(false)} 
      initialContent={initialContent}
      isSheet={isMobile}
    />
  );
  
  return (
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <div>
            <CardTitle>Recognize Your Top Fans</CardTitle>
            <CardDescription>Show appreciation to your most engaged followers.</CardDescription>
          </div>
           {isMobile ? (
              <Sheet open={isMentionOpen} onOpenChange={setIsMentionOpen}>
                <SheetTrigger asChild>{MentionTriggerButton}</SheetTrigger>
                <SheetContent side="bottom" className="h-[90vh] p-0">
                  <SheetHeader className="p-4 border-b">
                    <SheetTitle>Mention Your Top Fans</SheetTitle>
                  </SheetHeader>
                  <div className="pt-4 flex-1">
                    {MentionContent}
                  </div>
                </SheetContent>
              </Sheet>
            ) : (
              <Dialog open={isMentionOpen} onOpenChange={setIsMentionOpen}>
                <DialogTrigger asChild>{MentionTriggerButton}</DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Mention Your Top Fans</DialogTitle>
                  </DialogHeader>
                  <div className="pt-4">
                    {MentionContent}
                  </div>
                </DialogContent>
              </Dialog>
            )}
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {topFans.map(fan => (
              <div key={fan.id} className="flex items-center">
                <UserAvatar user={fan} />
                <div className="ml-3 flex-1">
                  <p className="font-semibold">{fan.name}</p>
                  <p className="text-sm text-muted-foreground">@{fan.username}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
  );
}


function EarningsDashboard({ user }: { user: User }) {
    const { toast } = useToast();
    const [earnings, setEarnings] = React.useState<Earning[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);

    React.useEffect(() => {
        const fetchEarnings = async () => {
            if (!user) return;
            setIsLoading(true);
            try {
                const fetchedEarnings = await getEarnings(user.id);
                setEarnings(fetchedEarnings);
            } catch (error) {
                console.error("Failed to fetch earnings:", error);
                toast({ variant: "destructive", title: "Could not load earnings data." });
            } finally {
                setIsLoading(false);
            }
        };
        fetchEarnings();
    }, [user, toast]);

    const earningsByDay = React.useMemo(() => {
        const data: { [key: string]: { gold: number, diamonds: number }} = {};
        for(let i=0; i<30; i++) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateString = format(date, 'MMM d');
            data[dateString] = { gold: 0, diamonds: 0};
        }
        earnings.forEach(earning => {
            const dateString = format(earning.timestamp, 'MMM d');
            if(data[dateString]) {
                data[dateString][earning.currency] += earning.amount;
            }
        });
        return Object.entries(data).map(([date, values]) => ({ date, ...values })).reverse();
    }, [earnings]);

    const totalGold = earnings.reduce((acc, curr) => curr.currency === 'gold' ? acc + curr.amount : acc, 0);
    const totalDiamonds = earnings.reduce((acc, curr) => curr.currency === 'diamond' ? acc + curr.amount : acc, 0);

    const chartConfig = {
      gold: {
        label: "Gold",
        color: "hsl(var(--primary))",
      },
      diamonds: {
        label: "Diamonds",
        color: "hsl(var(--chart-2))",
      },
    } satisfies import('@/components/ui/chart').ChartConfig;


    if (isLoading) {
        return (
            <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <Card><CardContent className="p-12"><Loader2 className="animate-spin mx-auto"/></CardContent></Card>
                    <Card><CardContent className="p-12"><Loader2 className="animate-spin mx-auto"/></CardContent></Card>
                </div>
                <Card><CardContent className="p-24"><Loader2 className="animate-spin mx-auto"/></CardContent></Card>
            </div>
        )
    }


    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <Card className="flex flex-col justify-between">
                    <CardHeader>
                        <CardTitle className="text-lg text-muted-foreground">Gold Balance</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-4xl font-bold flex items-center">
                            🪙 {formatNumber(user.creatorBalance?.gold || 0)}
                        </p>
                    </CardContent>
                </Card>
                <Card className="flex flex-col justify-between">
                    <CardHeader>
                        <CardTitle className="text-lg text-muted-foreground">Diamond Balance</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-4xl font-bold flex items-center">
                            💎 {formatNumber(user.creatorBalance?.diamonds || 0)}
                        </p>
                    </CardContent>
                </Card>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Earnings (Last 30 Days)</CardTitle>
                    <CardDescription>
                       Total: 🪙 {formatNumber(totalGold)} and 💎 {formatNumber(totalDiamonds)}
                    </CardDescription>
                </CardHeader>
                <CardContent className="h-64">
                   <ChartContainer config={chartConfig} className="h-full w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={earningsByDay}>
                                <XAxis dataKey="date" fontSize={10} tickLine={false} axisLine={false} />
                                <YAxis fontSize={10} tickLine={false} axisLine={false} />
                                <ChartTooltip content={<ChartTooltipContent />} />
                                <Bar dataKey="gold" stackId="a" fill="var(--color-gold)" name="Gold" radius={[4, 4, 0, 0]}/>
                                <Bar dataKey="diamonds" stackId="a" fill="var(--color-diamonds)" name="Diamonds" />
                            </BarChart>
                        </ResponsiveContainer>
                    </ChartContainer>
                </CardContent>
                 <CardFooter>
                    <Link href="/dashboard/cash-out" className="w-full">
                        <Button className="w-full">
                            <Banknote className="mr-2 h-4 w-4"/> Cash Out Earnings
                        </Button>
                    </Link>
                </CardFooter>
            </Card>

            <ConversionRatesCard />
            <MonetizationStatusCard user={user} />

            <Card>
                <CardHeader><CardTitle>Recent Earnings</CardTitle></CardHeader>
                <CardContent>
                    <ScrollArea className="h-72">
                        {earnings.length > 0 ? (
                            <div className="space-y-4">
                                {earnings.map(earning => (
                                    <div key={earning.id} className="flex items-center">
                                        <div className="p-2 rounded-full bg-secondary mr-3">
                                           {earning.type === 'gift' ? <Gift className="h-5 w-5 text-secondary-foreground"/> : <MoreVertical className="h-5 w-5 text-secondary-foreground"/>}
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-sm font-semibold">
                                                {earning.type === 'gift' && `Gift from @${earning.from.username}`}
                                                {earning.type === 'unlock' && `Post unlock by @${earning.from.username}`}
                                                {earning.type === 'subscription' && `New subscriber @${earning.from.username}`}
                                                {earning.type === 'tip' && `Tip from @${earning.from.username}`}
                                            </p>
                                            <p className="text-xs text-muted-foreground">{format(earning.timestamp, 'MMM d, yyyy')}</p>
                                        </div>
                                        <p className={cn("font-bold text-sm", earning.currency === 'gold' ? 'text-amber-500' : 'text-blue-500')}>
                                            + {earning.amount} {earning.currency === 'gold' ? '🪙' : '💎'}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                             <div className="text-center py-10 text-muted-foreground">
                                No earnings in the last 30 days.
                             </div>
                        )}
                    </ScrollArea>
                </CardContent>
            </Card>
        </div>
    )
}

function MonetizationStatusCard({ user }: { user: User }) {
  const accountAge = differenceInDays(new Date(), user.createdAt);

  const canUseGiftsAndLock = user.followers >= 1000 && accountAge >= 30;
  const canUseSubscriptions = user.followers >= 50000 && accountAge >= 180;
  
  const creatorSongs = allMockSongs.filter(s => s.artist.id === user.id);
  const tenSongsWith5kPlays = creatorSongs.filter(s => s.streams >= 5000).length >= 10;
  const totalDownloads = creatorSongs.reduce((sum, song) => sum + (song.downloads || 0), 0);

  const canUseTipping = isTippingEligible(user, allMockSongs);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Monetization Tools</CardTitle>
        <CardDescription>Unlock features by growing your audience and content.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <TooltipProvider>
            <MonetizationItem 
              title="Gifting & Locked Posts"
              isUnlocked={canUseGiftsAndLock}
              criteria={[
                { label: 'Followers', current: user.followers, required: 1000 },
                { label: 'Account Age (Days)', current: accountAge, required: 30 }
              ]}
            />
            <MonetizationItem 
              title="Music Tipping"
              isUnlocked={canUseTipping}
              criteria={[
                { label: 'Followers', current: user.followers, required: 10000 },
                { label: 'Account Age (Days)', current: accountAge, required: 60 },
                { 
                  label: 'Content Performance',
                  isCombined: true,
                  c1: { current: tenSongsWith5kPlays ? 10 : creatorSongs.filter(s => s.streams >= 5000).length, required: 10, label: "10 songs w/ 5k plays" },
                  c2: { current: totalDownloads, required: 1000, label: "1k downloads" }
                }
              ]}
            />
            <MonetizationItem 
              title="Subscriptions"
              isUnlocked={canUseSubscriptions}
              criteria={[
                { label: 'Followers', current: user.followers, required: 50000 },
                { label: 'Account Age (Days)', current: accountAge, required: 180 }
              ]}
            />
        </TooltipProvider>
      </CardContent>
    </Card>
  );
}

function MonetizationItem({ title, isUnlocked, criteria }: { title: string, isUnlocked: boolean, criteria: any[] }) {
    return (
        <div>
            <div className="flex justify-between items-center mb-2">
                <h3 className="font-semibold">{title}</h3>
                {isUnlocked 
                    ? <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300">Unlocked</Badge>
                    : <Badge variant="destructive">Locked</Badge>
                }
            </div>
            <div className="space-y-3 text-sm mt-2">
                {criteria.map((c, index) => {
                    if (c.isCombined) {
                        const isComplete = c.c1.current >= c.c1.required || c.c2.current >= c.c2.required;
                        return (
                             <div key={index}>
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="flex items-center gap-1.5">
                                        {isComplete ? <CheckCircle className="h-3 w-3 text-green-500" /> : <div className="h-3 w-3" />}
                                        <UiTooltip>
                                            <TooltipTrigger asChild>
                                                <span className="flex items-center gap-1">{c.label} <BadgeHelp className="h-3 w-3" /></span>
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                <p>10 songs with 5k plays each OR 1k total downloads.</p>
                                            </TooltipContent>
                                        </UiTooltip>
                                    </span>
                                </div>
                                <Progress value={isComplete ? 100 : Math.max((c.c1.current / c.c1.required) * 100, (c.c2.current / c.c2.required) * 100)} className="h-2" />
                            </div>
                        )
                    }
                    const isComplete = c.current >= c.required;
                    return (
                        <div key={c.label}>
                            <div className="flex justify-between text-xs mb-1">
                                <span className="flex items-center gap-1.5">
                                    {isComplete ? <CheckCircle className="h-3 w-3 text-green-500" /> : <div className="h-3 w-3" />}
                                    {c.label}
                                </span>
                                <span>{formatNumber(c.current)} / {formatNumber(c.required)}</span>
                            </div>
                            <Progress value={isComplete ? 100 : (c.current / c.required) * 100} className="h-2" />
                        </div>
                    );
                })}
            </div>
        </div>
    );
}


function ConversionRatesCard() {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Info /> Conversion Rates</CardTitle>
                <CardDescription>The value of platform currency for payouts.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="space-y-2 rounded-lg bg-secondary p-4">
                    <h3 className="font-bold">💎 Diamond Value</h3>
                    <p>1 Diamond = <span className="font-semibold">$0.50 USD</span></p>
                    <p>1 Diamond = <span className="font-semibold">100 LD</span></p>
                </div>
                <div className="space-y-2 rounded-lg bg-secondary p-4">
                    <h3 className="font-bold">🪙 Gold Value</h3>
                    <p>1 Gold = <span className="font-semibold">$0.01 USD</span></p>
                    <p>1 Gold = <span className="font-semibold">1.9 LD</span></p>
                </div>
            </CardContent>
        </Card>
    );
}


