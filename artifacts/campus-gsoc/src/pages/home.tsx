import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useListProjects, useGetProgramConfig } from "@workspace/api-client-react";
import { useAuthContext } from "@/lib/auth-context";
import {
  Trophy,
  Users,
  ArrowRight,
  Star,
  GitPullRequest,
  Building2,
  Zap,
  Code2,
  CheckCircle2,
  Calendar,
  Globe,
} from "lucide-react";

/* ── Google-colour dots used in the hero ── */
const DOT_COLOURS = ["#4285F4", "#EA4335", "#FBBC05", "#34A853"];

function HeroDots() {
  const dots = [
    { cx: "8%",  cy: "18%", r: 38, fill: "#4285F4", op: 0.18 },
    { cx: "92%", cy: "12%", r: 26, fill: "#EA4335", op: 0.20 },
    { cx: "78%", cy: "72%", r: 48, fill: "#34A853", op: 0.15 },
    { cx: "18%", cy: "78%", r: 32, fill: "#FBBC05", op: 0.22 },
    { cx: "50%", cy: "90%", r: 18, fill: "#4285F4", op: 0.12 },
    { cx: "62%", cy: "8%",  r: 14, fill: "#FBBC05", op: 0.25 },
    { cx: "35%", cy: "50%", r: 10, fill: "#EA4335", op: 0.10 },
    { cx: "85%", cy: "45%", r: 20, fill: "#4285F4", op: 0.12 },
  ];
  return (
    <svg className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">
      {dots.map((d, i) => (
        <circle key={i} cx={d.cx} cy={d.cy} r={d.r} fill={d.fill} opacity={d.op} />
      ))}
    </svg>
  );
}

/* ── Subtle dot-grid pattern ── */
function DotGrid() {
  return (
    <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-[0.07]" aria-hidden="true">
      <defs>
        <pattern id="dots" x="0" y="0" width="28" height="28" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.5" fill="#ffffff" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#dots)" />
    </svg>
  );
}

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

const GOOGLE_COLORS = ["text-[#4285F4]", "text-white", "text-[#FBBC05]", "text-white", "text-[#34A853]"];

const STATS = [
  { label: "Open Projects", value: "20+", icon: Code2, color: "text-[#4285F4]", bg: "bg-blue-50" },
  { label: "Organizations", value: "10+", icon: Building2, color: "text-[#EA4335]", bg: "bg-red-50" },
  { label: "Students", value: "200+", icon: Users, color: "text-[#FBBC05]", bg: "bg-yellow-50" },
  { label: "Points Awarded", value: "5K+", icon: Trophy, color: "text-[#34A853]", bg: "bg-green-50" },
];

const TIMELINE = [
  { date: "Now", label: "Applications Open", active: true, color: "#34A853" },
  { date: "May 25", label: "Application Deadline", active: false, color: "#FBBC05" },
  { date: "June 1", label: "Coding Begins", active: false, color: "#4285F4" },
  { date: "July 15", label: "Midterm Evaluations", active: false, color: "#EA4335" },
  { date: "Sept 30", label: "Program Ends", active: false, color: "#9C27B0" },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Sign Up",
    desc: "Create your account with Google Sign-In. Complete your developer profile — add your GitHub username, university, and skills.",
    color: "#4285F4",
    icon: "🔑",
  },
  {
    step: "02",
    title: "Browse & Apply",
    desc: "Explore open-source projects from top organizations. Filter by tech stack, difficulty, and slots available. Apply before May 25.",
    color: "#EA4335",
    icon: "🔍",
  },
  {
    step: "03",
    title: "Contribute PRs",
    desc: "Once accepted, submit pull requests to the project repository. Paste the GitHub PR URL in your dashboard to submit for review.",
    color: "#FBBC05",
    icon: "💻",
  },
  {
    step: "04",
    title: "Earn & Rise",
    desc: "Mentors review your contributions and award points. Climb the leaderboard and earn your GDG On Campus certificate.",
    color: "#34A853",
    icon: "🏆",
  },
];

function ProjectCardSkeleton() {
  return (
    <Card className="h-full border shadow-sm">
      <CardContent className="p-5 space-y-3">
        <Skeleton className="h-5 w-16 rounded-full" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
        <div className="flex gap-1.5 pt-1">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
      </CardContent>
    </Card>
  );
}

export default function Home() {
  const { currentUser } = useAuthContext();
  const { data: projects, isLoading: projectsLoading } = useListProjects({ status: "open", limit: 3 } as any);
  const { data: programConfig } = useGetProgramConfig();

  const featured = projects?.filter((p: any) => p.isFeatured).slice(0, 3) ?? projects?.slice(0, 3) ?? [];

  return (
    <div className="min-h-screen">

      {/* ═══════════════ HERO ═══════════════ */}
      <section
        className="relative overflow-hidden py-24 sm:py-32 px-4"
        style={{ background: "linear-gradient(135deg, #0a1628 0%, #152744 50%, #0d2618 100%)" }}
      >
        <DotGrid />
        <HeroDots />

        <div className="max-w-5xl mx-auto text-center relative z-10">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-sm text-white/90 mb-8 backdrop-blur-sm">
            <Zap className="w-3.5 h-3.5 text-[#FBBC05]" />
            Applications open · Deadline May 25, 2026
          </div>

          {/* Title */}
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-tight mb-6 tracking-tight">
            {["Campus ", "Summer", " of ", "Code"].map((word, i) => (
              <span key={i} className={GOOGLE_COLORS[i] ?? "text-white"}>{word}</span>
            ))}
            <span className="block text-white/70 text-3xl sm:text-4xl font-semibold mt-2">2026</span>
          </h1>

          <p className="text-lg sm:text-xl text-white/75 max-w-2xl mx-auto mb-10 leading-relaxed">
            Contribute to real open-source projects, earn points, and build your developer portfolio
            with GDG On Campus. Inspired by Google Summer of Code.
          </p>

          {/* CTAs */}
          <div className="flex flex-wrap justify-center gap-4 mb-12">
            {currentUser ? (
              <Link href="/dashboard">
                <Button
                  size="lg"
                  className="gap-2 h-12 px-8 text-base font-medium shadow-lg"
                  style={{ background: "#4285F4" }}
                >
                  Go to Dashboard <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            ) : (
              <Link href="/login">
                <Button
                  size="lg"
                  className="gap-2.5 h-12 px-8 text-base font-medium shadow-lg bg-white text-gray-800 hover:bg-gray-50"
                >
                  <GoogleLogo size={20} />
                  Get Started with Google
                </Button>
              </Link>
            )}
            <Link href="/projects">
              <Button
                size="lg"
                variant="outline"
                className="gap-2 h-12 px-8 text-base font-medium border-white/30 text-white hover:bg-white/10 hover:border-white/50 bg-transparent"
              >
                Browse Projects <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>

          {/* Quick trust signals */}
          <div className="flex flex-wrap justify-center gap-x-8 gap-y-2 text-sm text-white/55">
            {[
              "Free to participate",
              "Real open-source projects",
              "GDG On Campus certified",
            ].map((item) => (
              <span key={item} className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#34A853]" />
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ STATS BAR ═══════════════ */}
      <section className="border-y bg-white py-10 px-4">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          {STATS.map((stat) => (
            <div key={stat.label} className="text-center group">
              <div className={`w-12 h-12 rounded-2xl ${stat.bg} flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
              <div className="text-3xl font-bold text-foreground">{stat.value}</div>
              <div className="text-sm text-muted-foreground mt-0.5">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════ TIMELINE ═══════════════ */}
      <section className="py-16 px-4" style={{ background: "#f8f9fa" }}>
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 rounded-full px-4 py-1.5 text-sm font-medium mb-4">
              <Calendar className="w-4 h-4" />
              Program Timeline
            </div>
            <h2 className="text-3xl font-bold text-foreground">Key Dates for 2026</h2>
          </div>

          {/* Timeline track */}
          <div className="relative">
            {/* Connecting line */}
            <div className="hidden md:block absolute top-6 left-[10%] right-[10%] h-0.5 bg-gradient-to-r from-[#34A853] via-[#4285F4] to-[#9C27B0]" />

            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
              {TIMELINE.map((item, i) => (
                <div key={i} className="flex flex-col items-center text-center relative">
                  {/* Dot */}
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-white text-xs font-bold mb-3 shadow-md relative z-10"
                    style={{ background: item.color }}
                  >
                    {item.active ? <Zap className="w-5 h-5" /> : <span>{i + 1}</span>}
                  </div>
                  <div
                    className="text-sm font-bold mb-1"
                    style={{ color: item.color }}
                  >
                    {item.date}
                  </div>
                  <div className="text-sm text-muted-foreground leading-tight">{item.label}</div>
                  {item.active && (
                    <Badge className="mt-2 text-xs bg-green-50 text-green-700 border-green-200">
                      Now
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          </div>

          {programConfig && (
            <p className="text-center text-sm text-muted-foreground mt-8">
              Coding period: <strong>{programConfig.startDate}</strong> → <strong>{programConfig.endDate}</strong>
            </p>
          )}
        </div>
      </section>

      {/* ═══════════════ HOW IT WORKS ═══════════════ */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-3">How it works</h2>
            <p className="text-muted-foreground text-lg">Four steps to your open-source journey</p>
          </div>

          <div className="grid md:grid-cols-4 gap-6 relative">
            {/* Connector arrows */}
            <div className="hidden md:flex absolute top-8 left-[25%] right-[25%] justify-around pointer-events-none" style={{ width: "75%", left: "12.5%" }}>
              {[0, 1, 2].map((i) => (
                <ArrowRight key={i} className="w-5 h-5 text-muted-foreground/40 mt-0" />
              ))}
            </div>

            {HOW_IT_WORKS.map((item) => (
              <div key={item.step} className="group relative">
                <div className="bg-white rounded-2xl border shadow-sm hover:shadow-md transition-all duration-200 p-6 h-full flex flex-col">
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform"
                    style={{ background: item.color + "18" }}
                  >
                    {item.icon}
                  </div>
                  <div className="text-xs font-mono font-bold mb-2" style={{ color: item.color }}>
                    STEP {item.step}
                  </div>
                  <h3 className="font-bold text-lg mb-2 text-foreground">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed flex-1">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ FEATURED PROJECTS ═══════════════ */}
      <section className="py-16 px-4" style={{ background: "#f8f9fa" }}>
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center justify-between mb-10">
            <div>
              <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 rounded-full px-4 py-1.5 text-sm font-medium mb-3">
                <Star className="w-4 h-4 fill-blue-600" />
                Featured Projects
              </div>
              <h2 className="text-3xl font-bold text-foreground">Open-source projects<br />looking for contributors</h2>
            </div>
            <Link href="/projects" className="hidden sm:block">
              <Button variant="outline" className="gap-2">
                View all projects <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {projectsLoading
              ? [1, 2, 3].map((i) => <ProjectCardSkeleton key={i} />)
              : featured.length > 0
              ? featured.map((project: any) => (
                  <Link key={project.id} href={`/projects/${project.id}`}>
                    <Card className="h-full border shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group bg-white">
                      <CardContent className="p-5 flex flex-col h-full">
                        <div className="flex items-start justify-between mb-3">
                          <Badge
                            variant={
                              project.difficulty === "hard"
                                ? "destructive"
                                : project.difficulty === "easy"
                                ? "secondary"
                                : "outline"
                            }
                            className="capitalize"
                          >
                            {project.difficulty}
                          </Badge>
                          {project.isFeatured && (
                            <Star className="w-4 h-4 text-[#FBBC05] fill-[#FBBC05]" />
                          )}
                        </div>
                        <h3 className="font-semibold text-base mb-2 group-hover:text-primary transition-colors leading-snug">
                          {project.title}
                        </h3>
                        <p className="text-sm text-muted-foreground mb-4 line-clamp-2 flex-1 leading-relaxed">
                          {project.description}
                        </p>
                        <div className="flex flex-wrap gap-1.5 mb-4">
                          {project.techStack?.slice(0, 3).map((tech: string) => (
                            <Badge key={tech} variant="secondary" className="text-xs">
                              {tech}
                            </Badge>
                          ))}
                        </div>
                        <div className="pt-3 border-t flex items-center justify-between text-xs text-muted-foreground">
                          <span className="flex items-center gap-1.5">
                            <GitPullRequest className="w-3.5 h-3.5" />
                            {project.orgName ?? "Open Source"}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            {project.acceptedCount ?? 0}/{project.maxSlots} slots
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))
              : null}
          </div>

          <div className="mt-8 text-center sm:hidden">
            <Link href="/projects">
              <Button variant="outline" className="gap-2">
                View all projects <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════ CTA BANNER ═══════════════ */}
      <section
        className="py-16 px-4 relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, #0a1628 0%, #152744 100%)" }}
      >
        <HeroDots />
        <DotGrid />
        <div className="max-w-3xl mx-auto text-center relative z-10">
          <div className="flex justify-center gap-2 mb-6">
            {DOT_COLOURS.map((c) => (
              <div key={c} className="w-3 h-3 rounded-full" style={{ background: c }} />
            ))}
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Ready to start contributing?
          </h2>
          <p className="text-white/70 text-lg mb-8 leading-relaxed">
            Join hundreds of students building open-source software and growing their developer careers with GDG On Campus.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            {currentUser ? (
              <Link href="/dashboard">
                <Button size="lg" className="gap-2 h-12 px-8 bg-white text-gray-900 hover:bg-gray-50 font-medium">
                  Go to Dashboard <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            ) : (
              <Link href="/login">
                <Button size="lg" className="gap-2.5 h-12 px-8 bg-white text-gray-900 hover:bg-gray-50 font-medium">
                  <GoogleLogo size={20} />
                  Sign in with Google
                </Button>
              </Link>
            )}
            <Link href="/faq">
              <Button
                size="lg"
                variant="outline"
                className="gap-2 h-12 px-8 border-white/30 text-white hover:bg-white/10 bg-transparent font-medium"
              >
                <Globe className="w-4 h-4" />
                Read the FAQ
              </Button>
            </Link>
          </div>
          <p className="text-white/40 text-sm mt-8">
            Applications close May 25, 2026 · Program runs June 1 – September 30, 2026
          </p>
        </div>
      </section>
    </div>
  );
}
