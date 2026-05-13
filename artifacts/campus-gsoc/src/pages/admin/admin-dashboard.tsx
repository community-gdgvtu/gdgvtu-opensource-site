import { useState } from "react";
import { Link } from "wouter";
import {
  useGetAdminStats,
  useListAdminUsers,
  useApproveOrganization,
  useListOrganizations,
  useToggleUserBan,
  useUpdateUserRole,
  useSendAdminEmail,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import {
  Users, Building2, FolderGit2, Trophy, FileText, GitPullRequest,
  CheckCircle2, XCircle, Shield, AlertTriangle, Ban, UserCheck, Mail, Send, Eye,
} from "lucide-react";
import { useAuthContext } from "@/lib/auth-context";

export function AdminDashboard() {
  const { toast } = useToast();
  const { dbUser } = useAuthContext();

  const { data: stats, isLoading: statsLoading } = useGetAdminStats();
  const { data: users } = useListAdminUsers({ page: 1 } as any);
  const { data: pendingOrgs } = useListOrganizations({ status: "pending" } as any);

  const approveOrg = useApproveOrganization();
  const toggleBan = useToggleUserBan();
  const updateRole = useUpdateUserRole();
  const sendEmail = useSendAdminEmail();

  // Email broadcast form state
  const [emailForm, setEmailForm] = useState({
    recipients: "all" as "all" | "students" | "mentors",
    subject: "",
    body: "",
    previewTo: "",
  });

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

  const handleSendEmail = async (preview = false) => {
    if (!emailForm.subject.trim()) {
      toast({ title: "Subject is required", variant: "destructive" });
      return;
    }
    if (!emailForm.body.trim()) {
      toast({ title: "Message body is required", variant: "destructive" });
      return;
    }
    if (preview && !emailForm.previewTo.trim()) {
      toast({ title: "Enter a preview email address", variant: "destructive" });
      return;
    }

    try {
      const result = await sendEmail.mutateAsync({
        data: {
          recipients: emailForm.recipients,
          subject: emailForm.subject,
          body: emailForm.body,
          previewTo: preview ? emailForm.previewTo : undefined,
        },
      });

      if (preview) {
        toast({ title: `Preview sent to ${emailForm.previewTo}` });
      } else {
        toast({
          title: `Email sent to ${result.sent} recipient${result.sent !== 1 ? "s" : ""}`,
          description: result.skipped > 0 ? `${result.skipped} skipped (SMTP not configured)` : undefined,
        });
        setEmailForm((f) => ({ ...f, subject: "", body: "" }));
      }
    } catch {
      toast({ title: "Failed to send email", variant: "destructive" });
    }
  };

  const STAT_CARDS = statsLoading
    ? []
    : [
        { label: "Total Users", value: stats?.totalUsers ?? 0, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
        { label: "Organizations", value: stats?.totalOrgs ?? 0, icon: Building2, color: "text-purple-600", bg: "bg-purple-50" },
        { label: "Projects", value: stats?.totalProjects ?? 0, icon: FolderGit2, color: "text-green-600", bg: "bg-green-50" },
        { label: "Points Awarded", value: stats?.totalPointsAwarded ?? 0, icon: Trophy, color: "text-yellow-600", bg: "bg-yellow-50" },
        { label: "Applications", value: stats?.totalApplications ?? 0, icon: FileText, color: "text-red-600", bg: "bg-red-50" },
        { label: "Contributions", value: stats?.totalContributions ?? 0, icon: GitPullRequest, color: "text-cyan-600", bg: "bg-cyan-50" },
      ];

  const recipientLabel = {
    all: `All users (${stats?.totalUsers ?? "…"})`,
    students: `Students only (${stats?.totalStudents ?? "…"})`,
    mentors: `Mentors only (${stats?.totalMentors ?? "…"})`,
  }[emailForm.recipients];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Shield className="w-6 h-6 text-primary" /> Admin Dashboard
          </h2>
          <p className="text-muted-foreground mt-0.5">Manage users, organizations, and program communications</p>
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
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-lg" />
          ))}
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
              <Badge variant="destructive" className="text-xs ml-1 h-4 px-1.5">
                {pendingOrgs?.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="users" className="gap-2">
            <Users className="w-4 h-4" />
            Users
          </TabsTrigger>
          <TabsTrigger value="email" className="gap-2">
            <Mail className="w-4 h-4" />
            Email Broadcast
          </TabsTrigger>
        </TabsList>

        {/* ── Pending Orgs ── */}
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
                          {org.tags?.map((t: string) => (
                            <Badge key={t} variant="secondary" className="text-xs">
                              {t}
                            </Badge>
                          ))}
                        </div>
                        <div className="mt-2 text-xs text-muted-foreground">
                          Contact:{" "}
                          <a href={`mailto:${org.contactEmail}`} className="text-primary">
                            {org.contactEmail}
                          </a>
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

        {/* ── Users ── */}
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
                        <Badge
                          variant={user.role === "admin" ? "default" : "secondary"}
                          className="text-xs capitalize"
                        >
                          {user.role}
                        </Badge>
                        {user.isBanned && (
                          <Badge variant="destructive" className="text-xs">
                            Banned
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                      {user.university && (
                        <p className="text-xs text-muted-foreground truncate">{user.university}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <span className="text-sm font-medium text-muted-foreground mr-2">
                        {user.points} pts
                      </span>
                      {user.role !== "admin" && (
                        <>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-7 px-2 text-xs"
                            onClick={() =>
                              handleUpdateRole(user.id, (user.role === "mentor" ? "student" : "mentor") as string)
                            }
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

        {/* ── Email Broadcast ── */}
        <TabsContent value="email" className="mt-4">
          <div className="grid lg:grid-cols-5 gap-6">
            {/* Compose form */}
            <Card className="border-0 shadow-sm lg:col-span-3">
              <CardHeader className="pb-4">
                <CardTitle className="text-base flex items-center gap-2">
                  <Mail className="w-4 h-4 text-primary" />
                  Compose Broadcast Email
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-sm font-medium mb-2 block">Recipients</Label>
                  <Select
                    value={emailForm.recipients}
                    onValueChange={(v) =>
                      setEmailForm((f) => ({ ...f, recipients: v as "all" | "students" | "mentors" }))
                    }
                  >
                    <SelectTrigger className="h-10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All users ({stats?.totalUsers ?? "…"})</SelectItem>
                      <SelectItem value="students">Students only ({stats?.totalStudents ?? "…"})</SelectItem>
                      <SelectItem value="mentors">Mentors only ({stats?.totalMentors ?? "…"})</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-sm font-medium mb-2 block">Subject</Label>
                  <Input
                    placeholder="e.g. Important update about CSoC 2026"
                    value={emailForm.subject}
                    onChange={(e) => setEmailForm((f) => ({ ...f, subject: e.target.value }))}
                    className="h-10"
                  />
                </div>

                <div>
                  <Label className="text-sm font-medium mb-2 block">
                    Message Body
                    <span className="text-xs text-muted-foreground ml-2 font-normal">HTML supported</span>
                  </Label>
                  <Textarea
                    placeholder={`Hi everyone,\n\nWe have an important update about Campus Summer of Code 2026...\n\nBest,\nThe CSoC Team`}
                    value={emailForm.body}
                    onChange={(e) => setEmailForm((f) => ({ ...f, body: e.target.value }))}
                    className="resize-none text-sm font-mono"
                    rows={8}
                  />
                  <p className="text-xs text-muted-foreground mt-1.5">
                    A "View Dashboard" button and branded footer are automatically added.
                  </p>
                </div>

                <div className="pt-2 border-t flex gap-3">
                  <Button
                    className="flex-1 gap-2"
                    onClick={() => handleSendEmail(false)}
                    disabled={sendEmail.isPending}
                  >
                    <Send className="w-4 h-4" />
                    Send to {recipientLabel}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Preview & guidance */}
            <div className="lg:col-span-2 space-y-4">
              <Card className="border-0 shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Eye className="w-4 h-4 text-muted-foreground" />
                    Send Preview
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Send a test email to yourself before broadcasting to all users.
                  </p>
                  <Input
                    type="email"
                    placeholder={dbUser?.email ?? "your@email.com"}
                    value={emailForm.previewTo}
                    onChange={(e) => setEmailForm((f) => ({ ...f, previewTo: e.target.value }))}
                    className="h-9 text-sm"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full gap-2"
                    onClick={() => handleSendEmail(true)}
                    disabled={sendEmail.isPending}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Send Preview
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">📋 Usage Notes</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-xs text-muted-foreground">
                  <p>• HTML is allowed in the message body (bold, links, lists, etc.)</p>
                  <p>• Banned users are automatically excluded</p>
                  <p>• Emails are sent in batches of 10 to avoid SMTP limits</p>
                  <p>• A branded CSoC header and footer are added automatically</p>
                  <p>• Configure SMTP via the <code className="bg-muted px-1 rounded">SMTP_USER</code> and <code className="bg-muted px-1 rounded">SMTP_PASS</code> environment secrets</p>
                </CardContent>
              </Card>

              {sendEmail.data && (
                <Card className="border-0 shadow-sm border-l-4 border-l-green-500">
                  <CardContent className="p-4">
                    <p className="text-sm font-semibold text-green-700 mb-1">Last send result</p>
                    <p className="text-xs text-muted-foreground">
                      ✓ {sendEmail.data.sent} sent · {sendEmail.data.skipped} skipped
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
