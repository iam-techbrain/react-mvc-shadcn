import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Command,
  Copy,
  Database,
  Layers,
  Lock,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Terminal,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/context/AuthContext';

const FEATURES = [
  {
    icon: Lock,
    title: 'JWT Auth & Auto Hydration',
    description: 'Token persistence in localStorage, Axios Bearer interceptor, 401 handling, and /auth/me hydration.',
  },
  {
    icon: ShieldCheck,
    title: 'Role-Based Access Control',
    description: 'ProtectedRoute and RoleGuard supporting ADMIN, MANAGER, and USER access levels out of the box.',
  },
  {
    icon: Users,
    title: 'Users & Levels Management',
    description: 'Sortable tables, search & level filters, column visibility toggle, CSV export, and CRUD dialogs.',
  },
  {
    icon: Sparkles,
    title: 'Offline Demo Mode',
    description: 'Explore every page with in-memory dummy data in one click before connecting your live backend.',
  },
  {
    icon: Database,
    title: 'Express + Prisma Ready',
    description: 'Pre-wired to match create-express-mvc-prisma API contracts via VITE_API_URL.',
  },
  {
    icon: Terminal,
    title: 'Instant CLI Scaffolding',
    description: 'Scaffold new projects in seconds with npx create-react-mvc-shadcn my-app.',
  },
];

export function LandingPage() {
  const { isAuthenticated, loginAsDemo } = useAuth();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));

  useEffect(() => {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark') {
      document.documentElement.classList.add('dark');
      setIsDark(true);
    }
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('theme', next ? 'dark' : 'light');
  };

  const handleCopyCli = async () => {
    await navigator.clipboard.writeText('npx create-react-mvc-shadcn my-app');
    setCopied(true);
    toast.success('CLI command copied');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleTryDemo = () => {
    loginAsDemo('ADMIN');
    toast.success('Signed in as Demo ADMIN');
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* Navbar */}
      <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 md:px-6">
          <Link to="/" className="flex items-center gap-2.5 font-semibold">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Command className="h-4 w-4" />
            </div>
            <span>React MVC Shadcn</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">
              Features
            </a>
            <a href="#api" className="hover:text-foreground transition-colors">
              API Contract
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle theme">
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>

            {isAuthenticated ? (
              <Button asChild size="sm">
                <Link to="/dashboard">
                  Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="ghost" size="sm">
                  <Link to="/login">Sign in</Link>
                </Button>
                <Button asChild size="sm">
                  <Link to="/register">Get Started</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="mx-auto max-w-7xl px-4 py-16 md:px-6 md:py-24 text-center">
          <Badge variant="outline" className="mb-4 px-3 py-1 text-xs">
            React 19 + TypeScript + Vite + Tailwind CSS + shadcn/ui
          </Badge>

          <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
            Production-Ready RBAC Admin UI for Express MVC
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base text-muted-foreground sm:text-lg">
            A clean, type-safe frontend boilerplate pre-wired for{' '}
            <a
              href="https://www.npmjs.com/package/create-express-mvc-prisma"
              target="_blank"
              rel="noreferrer"
              className="rounded bg-muted px-1.5 py-0.5 font-mono text-sm underline underline-offset-4 hover:text-foreground"
            >
              create-express-mvc-prisma
            </a>{' '}
            authentication, role guards, user management, and access levels.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {isAuthenticated ? (
              <Button asChild size="lg">
                <Link to="/dashboard">
                  Open Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            ) : (
              <>
                <Button size="lg" onClick={handleTryDemo}>
                  Try Live Demo
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link to="/login">Sign in</Link>
                </Button>
              </>
            )}
          </div>

          {/* CLI Snippet */}
          <div className="mx-auto mt-8 flex max-w-md items-center justify-between rounded-lg border bg-muted/40 px-4 py-2.5 text-sm font-mono">
            <span className="truncate text-muted-foreground">npx create-react-mvc-shadcn my-app</span>
            <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0" onClick={handleCopyCli} aria-label="Copy CLI command">
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            </Button>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="border-t bg-muted/20 py-16">
          <div className="mx-auto max-w-7xl px-4 md:px-6">
            <div className="mb-10 text-center">
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Everything You Need Out of the Box</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Modular architecture designed for rapid full-stack delivery.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feat) => {
                const Icon = feat.icon;
                return (
                  <Card key={feat.title}>
                    <CardHeader>
                      <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 text-primary">
                        <Icon className="h-4 w-4" />
                      </div>
                      <CardTitle className="text-base">{feat.title}</CardTitle>
                      <CardDescription>{feat.description}</CardDescription>
                    </CardHeader>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* API Contract Section */}
        <section id="api" className="border-t py-16">
          <div className="mx-auto max-w-7xl px-4 md:px-6">
            <div className="mb-10 text-center">
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Pre-Wired Backend Contract</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Point <code className="font-mono">VITE_API_URL</code> to your{' '}
                <a
                  href="https://www.npmjs.com/package/create-express-mvc-prisma"
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-foreground underline underline-offset-4"
                >
                  create-express-mvc-prisma
                </a>{' '}
                Express server (<code className="font-mono">npm i create-express-mvc-prisma</code>) and start immediately.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Lock className="h-4 w-4 text-primary" />
                    Auth (/api/v1/auth)
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-1.5 text-xs font-mono text-muted-foreground">
                  <p>POST /register</p>
                  <p>POST /login</p>
                  <p>GET /me</p>
                  <p>PATCH /change-password</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Users className="h-4 w-4 text-primary" />
                    Users (/api/v1/users)
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-1.5 text-xs font-mono text-muted-foreground">
                  <p>GET /?q=&amp;levelId= (ADMIN, MANAGER)</p>
                  <p>POST / (ADMIN)</p>
                  <p>PATCH /:id &amp; /:id/assign-level (ADMIN)</p>
                  <p>DELETE /:id (ADMIN)</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Layers className="h-4 w-4 text-primary" />
                    Levels (/api/v1/levels)
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-1.5 text-xs font-mono text-muted-foreground">
                  <p>GET / &amp; GET /:id (Authenticated)</p>
                  <p>POST / (ADMIN)</p>
                  <p>PATCH /:id (ADMIN)</p>
                  <p>DELETE /:id (ADMIN)</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t px-4 py-6 text-center text-xs text-muted-foreground">
        &copy; {new Date().getFullYear()} Developed by{' '}
        <span className="font-medium text-foreground">The Code Brains</span>
      </footer>
    </div>
  );
}
