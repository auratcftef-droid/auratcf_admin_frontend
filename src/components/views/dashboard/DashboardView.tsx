import { StatsOverview } from "./StatsOverview"
import { RecentActivities } from "./RecentActivities"
import { LiveSessionsWidget } from "./LiveSessionsWidget"
import { RevenueChart } from "./RevenueChart"
import { TeachingPerformance } from "./TeachingPerformance"
import { TopInstructors } from "./TopInstructors"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import UnifiedLoading from "@/components/shared/loading/UnifiedLoading"
import { BookOpen, FileText, Video, BrainCircuit, Plus, TrendingUp, Users, DollarSign, Activity, Calendar, Clock, Star, Eye, Edit, MoreHorizontal, BarChart3, PieChart } from "lucide-react"

interface DashboardViewProps {
  stats: any
  liveSessions: any[]
  liveSessionsCount: number
  businessMetrics: any
  teachingStats: any
  allContent: any[]
  activeTab: 'courses' | 'tests' | 'videos' | 'simulations'
  setActiveTab: (tab: 'courses' | 'tests' | 'videos' | 'simulations') => void
  courseFilter: 'Tous' | 'Publiés' | 'Brouillons'
  setCourseFilter: (filter: 'Tous' | 'Publiés' | 'Brouillons') => void
  teachingPeriod: '7d' | '30d'
  setTeachingPeriod: (period: '7d' | '30d') => void
  isLoading: boolean
}

export function DashboardView({
  stats,
  liveSessions,
  liveSessionsCount,
  businessMetrics,
  teachingStats,
  allContent,
  activeTab,
  setActiveTab,
  courseFilter,
  setCourseFilter,
  teachingPeriod,
  setTeachingPeriod,
  isLoading
}: DashboardViewProps) {
  if (isLoading) {
    return <UnifiedLoading />
  }

  const getTabIcon = (tab: string) => {
    switch (tab) {
      case 'courses': return <BookOpen className="w-4 h-4" />
      case 'tests': return <FileText className="w-4 h-4" />
      case 'videos': return <Video className="w-4 h-4" />
      case 'simulations': return <BrainCircuit className="w-4 h-4" />
      default: return <BookOpen className="w-4 h-4" />
    }
  }

  const getTabCount = (tab: string) => {
    return allContent?.filter((item: any) => item.type === tab)?.length || 0
  }

  const getTabLabel = (tab: string) => {
    switch (tab) {
      case 'courses': return 'Cours'
      case 'tests': return 'Tests'
      case 'videos': return 'Vidéos'
      case 'simulations': return 'Simulations'
      default: return tab
    }
  }

  return (
    <div className="dashboard-view p-6 space-y-8">
      {/* Header Section */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-foreground">Tableau de bord</h1>
          <p className="text-muted-foreground">Vue d'ensemble de votre plateforme</p>
        </div>
        <div className="flex gap-3">
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
            <Plus className="w-4 h-4 mr-2" />
            Nouveau contenu
          </Button>
          <Button variant="outline">
            <BarChart3 className="w-4 h-4 mr-2" />
            Rapport
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <StatsOverview stats={stats} businessMetrics={businessMetrics} />

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Content Tabs */}
        <div className="lg:col-span-2">
          <Card className="h-full">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Contenu récent</CardTitle>
                <Badge variant="secondary" className="bg-muted">
                  {allContent?.length || 0} éléments
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={(value: any) => setActiveTab(value)} className="w-full">
                <TabsList className="grid w-full grid-cols-4 bg-muted">
                  {(['courses', 'tests', 'videos', 'simulations'] as const).map((tab) => (
                    <TabsTrigger 
                      key={tab}
                      value={tab} 
                      className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all duration-200"
                    >
                      <div className="flex items-center gap-2">
                        {getTabIcon(tab)}
                        <span className="hidden sm:inline">{getTabLabel(tab)}</span>
                        <Badge variant="secondary" className="ml-1 bg-muted-foreground/20 text-muted-foreground text-xs">
                          {getTabCount(tab)}
                        </Badge>
                      </div>
                    </TabsTrigger>
                  ))}
                </TabsList>
                
                <TabsContent value={activeTab} className="mt-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {allContent
                      ?.filter((item: any) => item.type === activeTab)
                      ?.slice(0, 6)
                      ?.map((item: any) => (
                        <Card key={item.id} className="group hover:shadow-md transition-all duration-300">
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-2">
                                  <h3 className="font-semibold text-foreground truncate">{item.title}</h3>
                                  <Badge 
                                    variant={item.status === 'published' ? 'default' : 'secondary'}
                                    className={item.status === 'published' 
                                      ? 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20 dark:bg-emerald-400/10 dark:text-emerald-300 dark:border-emerald-400/20'
                                      : 'bg-slate-500/10 text-slate-700 border-slate-500/20 dark:bg-slate-400/10 dark:text-slate-300 dark:border-slate-400/20'
                                    }
                                  >
                                    {item.status === 'published' ? 'Publié' : 'Brouillon'}
                                  </Badge>
                                </div>
                                <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{item.description}</p>
                                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                  <span className="flex items-center gap-1">
                                    <Users className="w-3 h-3" />
                                    {item.students || 0}
                                  </span>
                                  {item.rating > 0 && (
                                    <span className="flex items-center gap-1">
                                      <Star className="w-3 h-3 text-yellow-500" />
                                      {item.rating}
                                    </span>
                                  )}
                                  <span className="flex items-center gap-1">
                                    <Calendar className="w-3 h-3" />
                                    {new Date(item.createdAt || Date.now()).toLocaleDateString()}
                                  </span>
                                </div>
                              </div>
                              <div className="flex items-center gap-1 ml-2">
                                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                  <Eye className="w-4 h-4" />
                                </Button>
                                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                  <Edit className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Widgets */}
        <div className="space-y-6">
          {/* Live Sessions */}
          <LiveSessionsWidget 
            sessions={liveSessions}
            count={liveSessionsCount}
          />
          
          {/* Revenue Chart */}
          <RevenueChart metrics={businessMetrics} />
          
          {/* Top Instructors */}
          <TopInstructors instructors={teachingStats.topInstructors} />
        </div>
      </div>

      {/* Bottom Section - Performance & Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Teaching Performance */}
        <TeachingPerformance 
          stats={teachingStats}
          period={teachingPeriod}
          onPeriodChange={setTeachingPeriod}
        />
        
        {/* Recent Activities */}
        <RecentActivities activities={stats.recentActivities} />
      </div>
    </div>
  )
}
