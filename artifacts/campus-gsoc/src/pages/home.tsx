import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useListProjects, useGetProgramConfig } from "@workspace/api-client-react";
import { useAuthContext } from "@/lib/auth-context";
import {
  Code2,
  Trophy,
  Users,
  Calendar,
  ArrowRight,
  Star,
  GitPullRequest,
  Building2,
  Zap,
} from "lucide-react";

const COLORS = ["text-blue-600", "text-red-500", "text-yellow-500", "text-green-600"];

function GoogleLogo({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

export default function Home() {
  const { currentUser } = useAuthContext();
  const { data: projects } = useListProjects({ status: "open", limit: 3 } as any);
  const { data: programConfig } = useGetProgramConfig();

  const featured = projects?.filter((p: any) => p.isFeatured).slice(0, 3) ?? projects?.slice(0, 3) ?? [];

  const stats = [
    { label: "Open Projects", value: "20+", icon: Code2, color: "text-blue-600" },
    { label: "Organizations", value: "10+", icon: Building2, color: "text-red-500" },
    { label: "Students", value: "200+", icon: Users, color: "text-yellow-600" },
    { label: "Points Awarded", value: "5K+", icon: Trophy, color: "text-green-600" },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-green-50 py-20 px-4">
        <div className="absolute inset-0 bg-grid-pattern opacity-5" />
        <div className="max-w-5xl mx-auto text-center relative">
          <Badge variant="secondary" className="mb-6 gap-2 px-4 py-1.5 text-sm font-medium">
            <Zap className="w-3.5 h-3.5 text-yellow-500" />
            Applications open until May 25, 2026
          </Badge>

          <h1 className="text-5xl sm:text-6xl font-bold text-foreground mb-6 leading-tight">
            {["Campus", " ", "Summer", " of ", "Code"].map((word, i) => (
              <span key={i} className={i % 2 === 0 && word.trim() ? COLORS[i % COLORS.length] : ""}>
                {word}
              </span>
            ))}
          </h1>

          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            Contribute to open-source projects, earn points, and build your developer portfolio with GDG On Campus.
            Inspired by Google Summer of Code.
          </p>

          <div className="flex flex-wrap justify-center gap-3">
            {currentUser ? (
              <Link href="/dashboard">
                <Button size="lg" className="gap-2 shadow-md">
                  Go to Dashboard <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            ) : (
              <Link href="/login">
                <Button size="lg" className="gap-2 shadow-md">
                  <GoogleLogo size={18} />
                  Get Started with Google
                </Button>
              </Link>
            )}
            <Link href="/projects">
              <Button size="lg" variant="outline" className="gap-2">
                Browse Projects <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>

          {/* Timeline */}
          {programConfig && (
            <div className="mt-12 flex flex-wrap justify-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-primary" />
                <span>Program: <strong className="text-foreground">{programConfig.startDate} – {programConfig.endDate}</strong></span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 px-4 border-y bg-white">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <stat.icon className={`w-6 h-6 mx-auto mb-2 ${stat.color}`} />
              <div className="text-3xl font-bold text-foreground">{stat.value}</div>
              <div className="text-sm text-muted-foreground mt-0.5">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-3">How it works</h2>
          <p className="text-center text-muted-foreground mb-12">Four steps to your open-source journey</p>
          <div className="grid md:grid-cols-4 gap-6">
            {[
              { step: "01", title: "Sign Up", desc: "Create your account using Google. Complete your developer profile with skills and GitHub.", icon: "🔑" },
              { step: "02", title: "Browse Projects", desc: "Explore open-source projects from organizations. Filter by tech stack, difficulty, and tags.", icon: "🔍" },
              { step: "03", title: "Apply & Contribute", desc: "Submit your application. Once accepted, start contributing PRs to earn points.", icon: "💻" },
              { step: "04", title: "Earn & Grow", desc: "Climb the leaderboard, earn certificates, and build your open-source portfolio.", icon: "🏆" },
            ].map((item) => (
              <Card key={item.step} className="relative overflow-hidden border-0 shadow-sm">
                <CardContent className="p-6">
                  <div className="text-3xl mb-3">{item.icon}</div>
                  <Badge variant="secondary" className="mb-3 font-mono text-xs">{item.step}</Badge>
                  <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Projects */}
      {featured.length > 0 && (
        <section className="py-16 px-4">
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold mb-1">Featured Projects</h2>
                <p className="text-muted-foreground">Top open-source projects looking for contributors</p>
              </div>
              <Link href="/projects">
                <Button variant="outline" className="gap-2">
                  View all <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {featured.map((project: any) => (
                <Link key={project.id} href={`/projects/${project.id}`}>
                  <Card className="h-full hover:shadow-md transition-shadow cursor-pointer group">
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between mb-3">
                        <Badge variant={project.difficulty === "hard" ? "destructive" : project.difficulty === "easy" ? "secondary" : "outline"} className="capitalize">
                          {project.difficulty}
                        </Badge>
                        {project.isFeatured && <Star className="w-4 h-4 text-yellow-500 fill-yellow-400" />}
                      </div>
                      <h3 className="font-semibold text-base mb-1 group-hover:text-primary transition-colors">{project.title}</h3>
                      <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{project.description}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {project.techStack?.slice(0, 3).map((tech: string) => (
                          <Badge key={tech} variant="secondary" className="text-xs">{tech}</Badge>
                        ))}
                      </div>
                      <div className="mt-4 pt-4 border-t flex items-center gap-2 text-xs text-muted-foreground">
                        <GitPullRequest className="w-3.5 h-3.5" />
                        <span>{project.orgName ?? "Open Source"}</span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="border-t py-10 px-4 bg-white">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Code2 className="w-5 h-5 text-primary" />
            <span className="font-semibold text-foreground">Campus Summer of Code 2026</span>
          </div>
          <p className="text-sm text-muted-foreground">Organized by GDG On Campus · Inspired by Google Summer of Code</p>
        </div>
      </footer>
    </div>
  );
}
