import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, ArrowRight, Download, Layers, ShieldCheck, UserCog, Users } from 'lucide-react';
import { getRoleBadgeVariant } from '@/components/layout/AppLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/context/AuthContext';
import { levelsService } from '@/services/levels.service';
import { usersService } from '@/services/users.service';
import type { Level, User } from '@/types';

const MONTHLY_BARS = [
  { label: 'Jan', value: 42 },
  { label: 'Feb', value: 68 },
  { label: 'Mar', value: 55 },
  { label: 'Apr', value: 74 },
  { label: 'May', value: 48 },
  { label: 'Jun', value: 86 },
  { label: 'Jul', value: 64 },
  { label: 'Aug', value: 92 },
  { label: 'Sep', value: 58 },
  { label: 'Oct', value: 79 },
  { label: 'Nov', value: 67 },
  { label: 'Dec', value: 84 },
];

function getInitials(name?: string): string {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function DashboardPage() {
  const { user, hasRole, isDemoMode } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [levels, setLevels] = useState<Level[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'analytics'>('overview');

  const canViewUsers = hasRole(['ADMIN', 'MANAGER']);
  const isAdmin = hasRole('ADMIN');
  const roleName = user?.level?.name ?? 'USER';

  useEffect(() => {
    let active = true;
    async function loadOverview() {
      setLoading(true);
      try {
        const [levelsData, usersData] = await Promise.all([
          levelsService.getLevels().catch(() => []),
          canViewUsers ? usersService.getUsers().catch(() => []) : Promise.resolve([]),
        ]);
        if (!active) return;
        setLevels(levelsData);
        setUsers(usersData);
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadOverview();
    return () => {
      active = false;
    };
  }, [canViewUsers]);

  const privilegedCount = users.filter((u) => u.level?.name === 'ADMIN' || u.level?.name === 'MANAGER').length;

  const handleDownloadSummary = () => {
    const summary = {
      generatedAt: new Date().toISOString(),
      mode: isDemoMode ? 'demo' : 'api',
      currentUser: { name: user?.name, email: user?.email, role: roleName },
      totals: { users: users.length, levels: levels.length, privileged: privilegedCount },
    };
    const blob = new Blob([JSON.stringify(summary, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'dashboard-summary.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <Button onClick={handleDownloadSummary} size="sm">
          <Download className="h-4 w-4" />
          Download
        </Button>
      </div>

      {/* Segmented Tabs */}
      <div className="inline-flex h-9 items-center rounded-lg bg-muted p-1 text-muted-foreground">
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`rounded-md px-3 py-1 text-sm font-medium transition cursor-pointer ${
            activeTab === 'overview' ? 'bg-background text-foreground shadow-xs' : 'hover:text-foreground'
          }`}
        >
          Overview
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('analytics')}
          className={`rounded-md px-3 py-1 text-sm font-medium transition cursor-pointer ${
            activeTab === 'analytics' ? 'bg-background text-foreground shadow-xs' : 'hover:text-foreground'
          }`}
        >
          Analytics
        </button>
      </div>

      {activeTab === 'overview' ? (
        <>
          {/* 4 KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Current Role</CardTitle>
                <ShieldCheck className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{roleName}</div>
                <p className="text-xs text-muted-foreground mt-1 truncate">{user?.email}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{canViewUsers ? (loading ? '...' : users.length) : '—'}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {canViewUsers ? 'Registered accounts' : 'Admin/Manager only'}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Access Levels</CardTitle>
                <Layers className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{loading ? '...' : levels.length}</div>
                <p className="text-xs text-muted-foreground mt-1">Configured RBAC roles</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Privileged Accounts</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{canViewUsers ? (loading ? '...' : privilegedCount) : '1'}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {isDemoMode ? 'Offline Demo Session' : 'Live API Connected'}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* 2-Column Overview Grid */}
          <div className="grid gap-4 lg:grid-cols-7">
            <Card className="lg:col-span-4">
              <CardHeader>
                <CardTitle>Overview</CardTitle>
                <CardDescription>Monthly system activity overview</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex h-64 items-end gap-2 pt-4">
                  {MONTHLY_BARS.map((bar) => (
                    <div key={bar.label} className="flex flex-1 flex-col items-center gap-2 h-full justify-end">
                      <div
                        className="w-full rounded-t-md bg-primary transition-all hover:opacity-80"
                        style={{ height: `${bar.value}%` }}
                        title={`${bar.label}: ${bar.value}`}
                      />
                      <span className="text-[11px] text-muted-foreground">{bar.label}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-3">
              <CardHeader>
                <CardTitle>Recent Users</CardTitle>
                <CardDescription>
                  {canViewUsers
                    ? `Showing ${Math.min(5, users.length)} of ${users.length} registered users.`
                    : 'Your active account summary.'}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {(canViewUsers ? users.slice(0, 5) : user ? [user] : []).map((item) => {
                  const itemRole = item.level?.name ?? 'USER';
                  return (
                    <div key={item.id} className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold">
                          {getInitials(item.name)}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium leading-none">{item.name}</p>
                          <p className="truncate text-xs text-muted-foreground mt-1">{item.email}</p>
                        </div>
                      </div>
                      <Badge variant={getRoleBadgeVariant(itemRole)}>{itemRole}</Badge>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>
        </>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Role &amp; Endpoint Breakdown</CardTitle>
            <CardDescription>Distribution of users across configured access levels.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {levels.map((lvl) => {
              const count = users.filter((u) => u.level?.id === lvl.id || u.level?.name === lvl.name).length;
              const pct = users.length > 0 ? Math.round((count / users.length) * 100) : 0;
              return (
                <div key={lvl.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{lvl.name}</span>
                    <span className="text-muted-foreground">
                      {canViewUsers ? `${count} users (${pct}%)` : lvl.description || 'Active level'}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                    <div className="h-full bg-primary rounded-full" style={{ width: `${canViewUsers ? pct : 100}%` }} />
                  </div>
                </div>
              );
            })}

            <div className="pt-2 flex flex-wrap gap-2">
              {canViewUsers && (
                <Button asChild variant="outline" size="sm">
                  <Link to="/users">
                    <Users className="h-4 w-4" />
                    Manage Users
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              )}
              {isAdmin && (
                <Button asChild variant="outline" size="sm">
                  <Link to="/levels">
                    <Layers className="h-4 w-4" />
                    Manage Levels
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              )}
              <Button asChild variant="outline" size="sm">
                <Link to="/profile">
                  <UserCog className="h-4 w-4" />
                  Profile &amp; Security
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
