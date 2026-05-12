import { useAuthContext } from "@/lib/auth-context";
import { useListApplications, useListContributions, useUpdateApplication, useReviewContribution, useListProjects } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useState } from "react";
import { CheckCircle2, XCircle, FileText, GitPullRequest, Star, FolderGit2, Loader2 } from "lucide-react";

export function MentorDashboard() {
  const { dbUser } = useAuthContext();
  const { toast } = useToast();

  const { data: applications, refetch: refetchApps } = useListApplications({} as any);
  const { data: contributions, refetch: refetchContribs } = useListContributions({} as any);
  const { data: projects } = useListProjects({ mentorId: dbUser?.id } as any);

  const updateApp = useUpdateApplication();
  const reviewContrib = useReviewContribution();

  const [reviewDialog, setReviewDialog] = useState<{ id: string; title: string } | null>(null);
  const [reviewNote, setReviewNote] = useState("");
  const [reviewPoints, setReviewPoints] = useState("50");
  const [reviewAction, setReviewAction] = useState<"approved" | "rejected">("approved");

  const pendingApps = applications?.filter((a: any) => a.status === "pending" || a.status === "under_review") ?? [];
  const pendingContribs = contributions?.filter((c: any) => c.status === "pending") ?? [];

  const handleUpdateApp = async (id: string, status: string, note?: string) => {
    try {
      await updateApp.mutateAsync({ id, data: { status, reviewNote: note } });
      toast({ title: `Application ${status}` });
      refetchApps();
    } catch {
      toast({ title: "Action failed", variant: "destructive" });
    }
  };

  const handleReviewContrib = async () => {
    if (!reviewDialog) return;
    try {
      await reviewContrib.mutateAsync({
        id: reviewDialog.id,
        data: {
          status: reviewAction,
          pointsAwarded: reviewAction === "approved" ? parseInt(reviewPoints) || 50 : 0,
          reviewNote: reviewNote || undefined,
        }
      });
      toast({ title: `Contribution ${reviewAction}`, description: reviewAction === "approved" ? `${reviewPoints} points awarded` : undefined });
      setReviewDialog(null);
      setReviewNote("");
      refetchContribs();
    } catch {
      toast({ title: "Review failed", variant: "destructive" });
    }
  };

  const STATUS_BADGE: Record<string, string> = {
    pending: "bg-yellow-50 text-yellow-700",
    under_review: "bg-blue-50 text-blue-700",
    accepted: "bg-green-50 text-green-700",
    rejected: "bg-red-50 text-red-700",
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Mentor Dashboard</h2>
        <p className="text-muted-foreground mt-0.5">Review applications and contributions from your students</p>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="border-0 shadow-sm bg-yellow-50">
          <CardContent className="p-4 flex items-center gap-3">
            <FileText className="w-5 h-5 text-yellow-600" />
            <div>
              <div className="text-2xl font-bold text-yellow-700">{pendingApps.length}</div>
              <div className="text-xs text-yellow-600">Pending applications</div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-blue-50">
          <CardContent className="p-4 flex items-center gap-3">
            <GitPullRequest className="w-5 h-5 text-blue-600" />
            <div>
              <div className="text-2xl font-bold text-blue-700">{pendingContribs.length}</div>
              <div className="text-xs text-blue-600">PRs to review</div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-green-50">
          <CardContent className="p-4 flex items-center gap-3">
            <FolderGit2 className="w-5 h-5 text-green-600" />
            <div>
              <div className="text-2xl font-bold text-green-700">{projects?.length ?? 0}</div>
              <div className="text-xs text-green-600">My projects</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="applications">
        <TabsList>
          <TabsTrigger value="applications" className="gap-2">
            Applications
            {pendingApps.length > 0 && (
              <Badge variant="destructive" className="text-xs h-4 px-1.5">{pendingApps.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="contributions" className="gap-2">
            Contributions
            {pendingContribs.length > 0 && (
              <Badge variant="destructive" className="text-xs h-4 px-1.5">{pendingContribs.length}</Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="applications" className="mt-4 space-y-3">
          {pendingApps.length === 0 ? (
            <Card className="border-0 shadow-sm">
              <CardContent className="py-12 text-center text-muted-foreground">
                <CheckCircle2 className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p>No pending applications</p>
              </CardContent>
            </Card>
          ) : (
            pendingApps.map((app: any) => (
              <Card key={app.id} className="border-0 shadow-sm">
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <Avatar className="w-9 h-9 flex-shrink-0">
                      <AvatarImage src={app.studentAvatar} />
                      <AvatarFallback className="text-xs bg-primary/10 text-primary font-semibold">
                        {app.studentName?.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-medium text-sm">{app.studentName}</p>
                        <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${STATUS_BADGE[app.status] ?? ""}`}>
                          {app.status.replace("_", " ")}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mb-2">
                        Project: <span className="font-medium text-foreground">{app.projectTitle}</span>
                      </p>
                      <p className="text-sm text-muted-foreground line-clamp-2">{app.coverLetter}</p>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 text-xs gap-1 text-destructive border-destructive/30"
                        onClick={() => handleUpdateApp(app.id, "rejected")}
                      >
                        <XCircle className="w-3 h-3" /> Reject
                      </Button>
                      {app.status === "pending" && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs gap-1 text-blue-600 border-blue-200"
                          onClick={() => handleUpdateApp(app.id, "under_review")}
                        >
                          Review
                        </Button>
                      )}
                      <Button
                        size="sm"
                        className="h-7 text-xs gap-1"
                        onClick={() => handleUpdateApp(app.id, "accepted")}
                      >
                        <CheckCircle2 className="w-3 h-3" /> Accept
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="contributions" className="mt-4 space-y-3">
          {pendingContribs.length === 0 ? (
            <Card className="border-0 shadow-sm">
              <CardContent className="py-12 text-center text-muted-foreground">
                <GitPullRequest className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p>No pending PR reviews</p>
              </CardContent>
            </Card>
          ) : (
            pendingContribs.map((c: any) => (
              <Card key={c.id} className="border-0 shadow-sm">
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <Avatar className="w-9 h-9 flex-shrink-0">
                      <AvatarImage src={c.studentAvatar} />
                      <AvatarFallback className="text-xs bg-primary/10 text-primary font-semibold">
                        {c.studentName?.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm">{c.studentName}</p>
                      <p className="text-xs text-muted-foreground mb-1">Project: <span className="font-medium text-foreground">{c.projectTitle}</span></p>
                      <p className="text-sm font-medium">{c.title}</p>
                      {c.description && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{c.description}</p>}
                      <a href={c.prUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline mt-1 block">
                        View PR →
                      </a>
                    </div>
                    <Button
                      size="sm"
                      className="flex-shrink-0"
                      onClick={() => {
                        setReviewDialog({ id: c.id, title: c.title });
                        setReviewNote("");
                        setReviewPoints("50");
                        setReviewAction("approved");
                      }}
                    >
                      <Star className="w-3.5 h-3.5 mr-1.5" />
                      Review
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>

      {/* Review dialog */}
      <Dialog open={!!reviewDialog} onOpenChange={() => setReviewDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Review Contribution</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">{reviewDialog?.title}</p>
          <div className="space-y-4">
            <div className="flex gap-3">
              <Button
                variant={reviewAction === "approved" ? "default" : "outline"}
                className="flex-1"
                onClick={() => setReviewAction("approved")}
              >
                <CheckCircle2 className="w-4 h-4 mr-2" /> Approve
              </Button>
              <Button
                variant={reviewAction === "rejected" ? "destructive" : "outline"}
                className="flex-1"
                onClick={() => setReviewAction("rejected")}
              >
                <XCircle className="w-4 h-4 mr-2" /> Reject
              </Button>
            </div>
            {reviewAction === "approved" && (
              <div className="space-y-2">
                <Label>Points to award</Label>
                <Input
                  type="number"
                  min={0}
                  max={500}
                  value={reviewPoints}
                  onChange={(e) => setReviewPoints(e.target.value)}
                />
              </div>
            )}
            <div className="space-y-2">
              <Label>Review note (optional)</Label>
              <Textarea
                placeholder="Feedback for the student..."
                rows={3}
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReviewDialog(null)}>Cancel</Button>
            <Button
              onClick={handleReviewContrib}
              disabled={reviewContrib.isPending}
              variant={reviewAction === "rejected" ? "destructive" : "default"}
            >
              {reviewContrib.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Submit Review
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
