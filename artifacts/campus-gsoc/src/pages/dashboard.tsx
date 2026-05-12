import { Link } from "wouter";
import { useAuthContext } from "@/lib/auth-context";
import { useGetUserStats, useListApplications, useListContributions, useListPointTransactions } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import {
  Trophy, GitPullRequest, FileText, Star, ArrowRight,
  TrendingUp, Clock, CheckCircle2, XCircle, Loader2, User
} from "lucide-react";
import { AdminDashboard } from "./admin/admin-dashboard";
import { MentorDashboard } from "./mentor/mentor-dashboard";

function StudentDashboard() {
  const { dbUser } = useAuthContext();

  const { data: stats, isLoading: statsLoading } = useGetUserStats(dbUser?.id ?? "", {
    query: { enabled: !!dbUser?.id }
  });
  const { data: applications, isLoading: appsLoading } = useListApplications(
    { studentId: dbUser?.id } as any,
    { query: { enabled: !!dbUser?.id } }
  );
  const { data: contributions, isLoading: contribLoading } = useListContributions(
    { studentId: dbUser?.id } as any,
    { query: { enabled: !!dbUser?.id } }
  );
  const { data: transactions } = useListPointTransactions();

  const STATUS_COLORS: Record<string, string> = {
    pending: "text-yellow-600 bg-yellow-50",
    under_review: "text-blue-600 bg-blue-50",
    accepted: "text-green-600 bg-green-50",
    rejected: "text-red-600 bg-red-50",
    withdrawn: "text-gray-600 bg-gray-50",
    approved: "text-green-600 bg-green-50",
  };

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Welcome back, {dbUser?.name?.split(" ")[0]}!</h2>
          <p className="text-muted-foreground mt-0.5">Here's your progress in CSoC 2026</p>
        </div>
        <Link href="/projects">
          <Button className="gap-2">
            Browse Projects <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </div>

      {/* Stats row */}
      {statsLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-28 rounded-lg" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="border-0 shadow-sm bg-gradient-to-br from-blue-50 to-blue-100/50">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <Trophy className="w-5 h-5 text-blue-600" />
                <span className="text-xs text-blue-600 font-medium">Rank #{stats?.rank ?? "–"}</span>
              </div>
              <div className="text-3xl font-bold text-blue-700">{stats?.totalPoints ?? 0}</div>
              <div className="text-xs text-blue-600 mt-1">Total points</div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm bg-gradient-to-br from-green-50 to-green-100/50">
            <CardContent className="p-5">
              <GitPullRequest className="w-5 h-5 text-green-600 mb-3" />
              <div className="text-3xl font-bold text-green-700">{stats?.approvedContributions ?? 0}</div>
              <div className="text-xs text-green-600 mt-1">Merged PRs</div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm bg-gradient-to-br from-purple-50 to-purple-100/50">
            <CardContent className="p-5">
              <FileText className="w-5 h-5 text-purple-600 mb-3" />
              <div className="text-3xl font-bold text-purple-700">{stats?.applicationsCount ?? 0}</div>
              <div className="text-xs text-purple-600 mt-1">Applications</div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm bg-gradient-to-br from-orange-50 to-orange-100/50">
            <CardContent className="p-5">
              <Star className="w-5 h-5 text-orange-600 mb-3" />
              <div className="text-3xl font-bold text-orange-700">{stats?.acceptedApplications ?? 0}</div>
              <div className="text-xs text-orange-600 mt-1">Accepted</div>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Applications */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3 flex-row items-center justify-between">
            <CardTitle className="text-base">My Applications</CardTitle>
            <Badge variant="secondary">{applications?.length ?? 0}</Badge>
          </CardHeader>
          <CardContent>
            {appsLoading ? (
              <div className="space-y-3">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-12" />)}</div>
            ) : applications?.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <FileText className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No applications yet</p>
                <Link href="/projects">
                  <Button variant="outline" size="sm" className="mt-3">Browse projects</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {applications?.slice(0, 5).map((app: any) => (
                  <div key={app.id} className="flex items-center justify-between p-3 bg-muted/40 rounded-lg">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{app.projectTitle ?? "Project"}</p>
                      <p className="text-xs text-muted-foreground truncate">{app.orgName}</p>
                    </div>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${STATUS_COLORS[app.status] ?? ""}`}>
                      {app.status.replace("_", " ")}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Contributions */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3 flex-row items-center justify-between">
            <CardTitle className="text-base">My Contributions</CardTitle>
            <Badge variant="secondary">{contributions?.length ?? 0}</Badge>
          </CardHeader>
          <CardContent>
            {contribLoading ? (
              <div className="space-y-3">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-12" />)}</div>
            ) : contributions?.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <GitPullRequest className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No contributions yet</p>
                <Link href="/dashboard/contribute">
                  <Button variant="outline" size="sm" className="mt-3">Submit a PR</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {contributions?.slice(0, 5).map((c: any) => (
                  <div key={c.id} className="flex items-center justify-between p-3 bg-muted/40 rounded-lg">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{c.title}</p>
                      <a
                        href={c.prUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-primary hover:underline truncate block"
                      >
                        View PR
                      </a>
                    </div>
                    <div className="text-right flex-shrink-0 ml-2">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${STATUS_COLORS[c.status] ?? ""}`}>
                        {c.status}
                      </span>
                      {c.pointsAwarded && (
                        <div className="text-xs text-blue-600 mt-0.5 font-medium">+{c.pointsAwarded}pts</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Point history */}
      {transactions && transactions.length > 0 && (
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" />
              Recent Points
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {transactions.slice(0, 8).map((t: any) => (
                <div key={t.id} className="flex items-center justify-between py-2 border-b last:border-0">
                  <p className="text-sm text-muted-foreground flex-1">{t.reason}</p>
                  <span className="text-sm font-semibold text-green-600 ml-2">+{t.amount}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function Dashboard() {
  const { dbUser, isLoading, currentUser } = useAuthContext();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground">Please sign in to view your dashboard.</p>
        <Link href="/login"><Button className="mt-4">Sign in</Button></Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {dbUser?.role === "admin" ? (
          <AdminDashboard />
        ) : dbUser?.role === "mentor" ? (
          <MentorDashboard />
        ) : (
          <StudentDashboard />
        )}
      </div>
    </div>
  );
}
