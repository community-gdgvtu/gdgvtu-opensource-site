import { Link } from "wouter";
import { useGetAdminStats, useListAdminUsers, useApproveOrganization, useListOrganizations, useToggleUserBan, useUpdateUserRole } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import {
  Users, Building2, FolderGit2, Trophy, FileText, GitPullRequest,
  CheckCircle2, XCircle, Shield, AlertTriangle, TrendingUp, Ban, UserCheck
} from "lucide-react";

export function AdminDashboard() {
  const { toast } = useToast();
  const { data: stats, isLoading: statsLoading } = useGetAdminStats();
  const { data: users } = useListAdminUsers({ page: 1 } as any);
  const { data: pendingOrgs } = useListOrganizations({ status: "pending" } as any);

  const approveOrg = useApproveOrganization();
  const toggleBan = useToggleUserBan();
  const updateRole = useUpdateUserRole();

  const handleApproveOrg = async (id: string, action: "approved" | "rejected") => {
    try {
      await approveOrg.mutateAsync({ id, data: { action } });
      toast({ title: `Organization ${action}` });
    } catch {
      toast({ title: "Action failed", variant: "destructive" });
    }
  };

  const handleToggleBan = async (id: string) => {
    try {
      await toggleBan.mutateAsync({ id });
      toast({ title: "User status updated" });
    } catch {
      toast({ title: "Action failed", variant: "destructive" });
    }
  };

  const handleUpdateRole = async (id: string, role: string) => {
    try {
      await updateRole.mutateAsync({ id, data: { role } });
      toast({ title: `Role updated to ${role}` });
    } catch {
      toast({ title: "Action failed", variant: "destructive" });
    }
  };

  const STAT_CARDS = statsLoading ? [] : [
    { label: "Total Users", value: stats?.totalUsers ?? 0, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Organizations", value: stats?.totalOrgs ?? 0, icon: Building2, color: "text-purple-600", bg: "bg-purple-50" },
    { label: "Projects", value: stats?.totalProjects ?? 0, icon: FolderGit2, color: "text-green-600", bg: "bg-green-50" },
    { label: "Points Awarded", value: stats?.totalPointsAwarded ?? 0, icon: Trophy, color: "text-yellow-600", bg: "bg-yellow-50" },
    { label: "Applications", value: stats?.totalApplications ?? 0, icon: FileText, color: "text-red-600", bg: "bg-red-50" },
    { label: "Contributions", value: stats?.totalContributions ?? 0, icon: GitPullRequest, color: "text-cyan-600", bg: "bg-cyan-50" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Shield className="w-6 h-6 text-primary" /> Admin Dashboard
          </h2>
          <p className="text-muted-foreground mt-0.5">Manage users, organizations, and program settings</p>
        </div>
        {stats && (
          <div className="flex gap-2">
            {(stats.pendingOrgs ?? 0) > 0 && (
              <Badge variant="secondary" className="gap-1.5">
                <AlertTriangle className="w-3 h-3 text-yellow-500" />
                {stats.pendingOrgs} pending orgs
              </Badge>
            )}
          </div>
        )}
      </div>

      {/* Stats grid */}
      {statsLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-24 rounded-lg" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {STAT_CARDS.map((s) => (
            <Card key={s.label} className="border-0 shadow-sm">
              <CardContent className="p-4">
                <div className={`w-8 h-8 rounded-lg ${s.bg} flex items-center justify-center mb-3`}>
                  <s.icon className={`w-4 h-4 ${s.color}`} />
                </div>
                <div className="text-2xl font-bold">{s.value.toLocaleString()}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{s.label}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Tabs defaultValue="orgs">
        <TabsList>
          <TabsTrigger value="orgs" className="gap-2">
            <Building2 className="w-4 h-4" />
            Pending Orgs
            {(pendingOrgs?.length ?? 0) > 0 && (
              <Badge variant="destructive" className="text-xs ml-1 h-4 px-1.5">{pendingOrgs?.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="users" className="gap-2">
            <Users className="w-4 h-4" />
            Users
          </TabsTrigger>
        </TabsList>

        <TabsContent value="orgs" className="mt-4">
          {!pendingOrgs || pendingOrgs.length === 0 ? (
            <Card className="border-0 shadow-sm">
              <CardContent className="py-12 text-center text-muted-foreground">
                <CheckCircle2 className="w-10 h-10 mx-auto mb-3 text-green-500 opacity-50" />
                <p>No pending organization applications</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {pendingOrgs.map((org: any) => (
                <Card key={org.id} className="border-0 shadow-sm">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-base">{org.name}</h3>
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{org.description}</p>
                        <div className="flex gap-2 mt-2 flex-wrap">
                          {org.tags?.map((t: string) => <Badge key={t} variant="secondary" className="text-xs">{t}</Badge>)}
                        </div>
                        <div className="mt-2 text-xs text-muted-foreground">
                          Contact: <a href={`mailto:${org.contactEmail}`} className="text-primary">{org.contactEmail}</a>
                        </div>
                      </div>
                      <div className="flex gap-2 flex-shrink-0">
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1.5 text-destructive border-destructive/30 hover:bg-destructive/5"
                          onClick={() => handleApproveOrg(org.id, "rejected")}
                        >
                          <XCircle className="w-3.5 h-3.5" /> Reject
                        </Button>
                        <Button
                          size="sm"
                          className="gap-1.5"
                          onClick={() => handleApproveOrg(org.id, "approved")}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="users" className="mt-4">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-0">
              <div className="divide-y">
                {users?.users?.map((user: any) => (
                  <div key={user.id} className="flex items-center gap-4 p-4">
                    <Avatar className="w-9 h-9 flex-shrink-0">
                      <AvatarImage src={user.avatar ?? undefined} />
                      <AvatarFallback className="text-xs bg-primary/10 text-primary font-semibold">
                        {user.name?.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium truncate">{user.name}</p>
                        <Badge variant={user.role === "admin" ? "default" : "secondary"} className="text-xs capitalize">{user.role}</Badge>
                        {user.isBanned && <Badge variant="destructive" className="text-xs">Banned</Badge>}
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <span className="text-sm font-medium text-muted-foreground mr-2">{user.points} pts</span>
                      {user.role !== "admin" && (
                        <>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-7 px-2 text-xs"
                            onClick={() => handleUpdateRole(user.id, user.role === "mentor" ? "student" : "mentor")}
                          >
                            <UserCheck className="w-3 h-3 mr-1" />
                            {user.role === "mentor" ? "→ Student" : "→ Mentor"}
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className={`h-7 px-2 text-xs ${user.isBanned ? "text-green-600" : "text-destructive"}`}
                            onClick={() => handleToggleBan(user.id)}
                          >
                            <Ban className="w-3 h-3 mr-1" />
                            {user.isBanned ? "Unban" : "Ban"}
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
