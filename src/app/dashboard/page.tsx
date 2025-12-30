'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Trophy, Coins, Gamepad2, LogOut, User, CreditCard, Bell, TrendingUp } from 'lucide-react'

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [tournaments, setTournaments] = useState<any[]>([])
  const [subscriptions, setSubscriptions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      // Load user data
      const userRes = await fetch('/api/auth/me')
      if (userRes.ok) {
        const userData = await userRes.json()
        setUser(userData.user)
      } else {
        router.push('/login')
        return
      }

      // Load user's tournaments
      const tourRes = await fetch('/api/tournaments?status=upcoming')
      if (tourRes.ok) {
        const tourData = await tourRes.json()
        setTournaments(tourData.tournaments || [])
      }

      // Load subscriptions
      const subRes = await fetch('/api/subscriptions')
      if (subRes.ok) {
        const subData = await subRes.json()
        setSubscriptions(subData.subscriptions || [])
      }
    } catch (err) {
      console.error('Failed to load dashboard data:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      localStorage.clear()
      router.push('/')
    } catch (err) {
      console.error('Logout failed:', err)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="text-2xl font-bold">
              GameZone
            </Link>
            <Badge variant="outline" className="hidden sm:inline-flex">
              Dashboard
            </Badge>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/tournaments">
              <Button variant="ghost" size="sm">
                <Trophy className="w-4 h-4 mr-2" />
                Tournaments
              </Button>
            </Link>
            <Link href="/games">
              <Button variant="ghost" size="sm">
                <Gamepad2 className="w-4 h-4 mr-2" />
                Play Games
              </Button>
            </Link>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">
            Welcome back, {user?.name || user?.username || 'Player'}!
          </h1>
          <p className="text-muted-foreground">
            Ready to play and win some tournaments?
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Wallet Balance</p>
                  <p className="text-2xl font-bold">K{user?.walletBalance?.toFixed(2) || '0.00'}</p>
                </div>
                <Coins className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Skill Level</p>
                  <p className="text-2xl font-bold">{user?.skillLevel || 1000}</p>
                </div>
                <TrendingUp className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Active Subscriptions</p>
                  <p className="text-2xl font-bold">{subscriptions.filter((s: any) => s.status === 'active').length}</p>
                </div>
                <CreditCard className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Account Status</p>
                  <p className="text-lg font-bold">
                    {user?.isVerified ? (
                      <Badge className="bg-green-500">Verified</Badge>
                    ) : (
                      <Badge variant="secondary">Unverified</Badge>
                    )}
                  </p>
                </div>
                <User className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="tournaments">My Tournaments</TabsTrigger>
            <TabsTrigger value="subscriptions">Subscriptions</TabsTrigger>
            <TabsTrigger value="profile">Profile</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                  <CardDescription>Get started with these actions</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Link href="/games">
                    <Button className="w-full justify-start">
                      <Gamepad2 className="w-4 h-4 mr-2" />
                      Play Games
                    </Button>
                  </Link>
                  <Link href="/tournaments">
                    <Button className="w-full justify-start" variant="outline">
                      <Trophy className="w-4 h-4 mr-2" />
                      Join Tournament
                    </Button>
                  </Link>
                  <Button className="w-full justify-start" variant="outline">
                    <CreditCard className="w-4 h-4 mr-2" />
                    Top Up Wallet
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                  <CardDescription>Your latest game activity</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-muted-foreground">
                    <Gamepad2 className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No recent activity</p>
                    <Link href="/games" className="text-primary hover:underline">
                      Start playing now
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Tournaments Tab */}
          <TabsContent value="tournaments" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Available Tournaments</h2>
              <Link href="/tournaments">
                <Button variant="outline">View All</Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tournaments.length === 0 ? (
                <Card className="col-span-full">
                  <CardContent className="py-12 text-center">
                    <Trophy className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground mb-4">No upcoming tournaments</p>
                    <Link href="/tournaments">
                      <Button>Browse Tournaments</Button>
                    </Link>
                  </CardContent>
                </Card>
              ) : (
                tournaments.slice(0, 6).map((tournament) => (
                  <Card key={tournament.id}>
                    <CardHeader>
                      <CardTitle className="text-lg">{tournament.name}</CardTitle>
                      <CardDescription>{tournament.game?.name}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Entry Fee</span>
                        <span className="font-semibold">K{tournament.entryFee}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Prize Pool</span>
                        <span className="font-semibold text-green-600">K{tournament.prizePool}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Players</span>
                        <span className="text-sm">{tournament.currentParticipants}/{tournament.maxParticipants || '∞'}</span>
                      </div>
                      <Link href={`/tournaments/${tournament.id}`}>
                        <Button className="w-full" size="sm">
                          Join Now
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          {/* Subscriptions Tab */}
          <TabsContent value="subscriptions" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">My Subscriptions</h2>
              <Link href="/#subscription-plans">
                <Button>View Plans</Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {subscriptions.length === 0 ? (
                <Card className="col-span-full">
                  <CardContent className="py-12 text-center">
                    <CreditCard className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground mb-4">No active subscriptions</p>
                    <Link href="/#subscription-plans">
                      <Button>Browse Plans</Button>
                    </Link>
                  </CardContent>
                </Card>
              ) : (
                subscriptions.map((sub: any) => (
                  <Card key={sub.id}>
                    <CardHeader>
                      <CardTitle>{sub.plan?.name}</CardTitle>
                      <CardDescription>
                        {sub.status === 'active' ? 'Active' : 'Inactive'}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Billing Cycle</span>
                        <span className="capitalize">{sub.billingCycle}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Started</span>
                        <span>{new Date(sub.startDate).toLocaleDateString()}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Ends</span>
                        <span>{new Date(sub.endDate).toLocaleDateString()}</span>
                      </div>
                      <Badge className={sub.status === 'active' ? 'bg-green-500' : 'bg-destructive'}>
                        {sub.status.toUpperCase()}
                      </Badge>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          {/* Profile Tab */}
          <TabsContent value="profile" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Profile Information</CardTitle>
                <CardDescription>Manage your account details</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Name</label>
                    <p className="text-lg">{user?.name || 'Not set'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Username</label>
                    <p className="text-lg">{user?.username || 'Not set'}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Email</label>
                    <p className="text-lg">{user?.email}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Phone</label>
                    <p className="text-lg">{user?.phone || 'Not set'}</p>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium">Country</label>
                  <p className="text-lg">{user?.country || 'Not set'}</p>
                </div>
                <Button variant="outline">Edit Profile</Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
