import { useState } from "react";
import { useParams, useLocation, Link } from "wouter";
import {
  useGetProject,
  useCreateApplication,
  useListApplications,
} from "@workspace/api-client-react";
import { useAuthContext } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowLeft, Star, GitPullRequest, Users, ExternalLink,
  Building2, User, Code2, AlertCircle, CheckCircle2, Loader2
} from "lucide-react";

export default function ProjectDetail() {
  const params = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { currentUser, dbUser } = useAuthContext();
  const { toast } = useToast();

  const [applyOpen, setApplyOpen] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [proposalUrl, setProposalUrl] = useState("");

  const { data: project, isLoading } = useGetProject(params.id);
  const { data: myApplications } = useListApplications(
    { studentId: dbUser?.id } as any,
    { query: { enabled: !!dbUser && dbUser.role === "student" } }
  );

  const createApplication = useCreateApplication();

  const alreadyApplied = myApplications?.some(
    (a: any) => a.projectId === params.id && a.status !== "withdrawn"
  );

  const handleApply = async () => {
    if (!coverLetter.trim()) {
      toast({ title: "Cover letter required", variant: "destructive" });
      return;
    }
    try {
      await createApplication.mutateAsync({
        data: {
          projectId: params.id,
          coverLetter,
          proposalUrl: proposalUrl || undefined,
        }
      });
      toast({ title: "Application submitted!", description: "The mentor will review your application soon." });
      setApplyOpen(false);
      setCoverLetter("");
      setProposalUrl("");
    } catch {
      toast({ title: "Failed to submit application", variant: "destructive" });
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-10">
        <Skeleton className="h-8 w-24 mb-8" />
        <Skeleton className="h-10 w-3/4 mb-4" />
        <Skeleton className="h-5 w-full mb-2" />
        <Skeleton className="h-5 w-full mb-2" />
        <Skeleton className="h-5 w-2/3" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <p className="text-muted-foreground">Project not found.</p>
        <Link href="/projects"><Button variant="outline" className="mt-4">Back to projects</Button></Link>
      </div>
    );
  }

  const DIFFICULTY_COLORS = {
    easy: "secondary",
    medium: "outline",
    hard: "destructive",
  } as const;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <button
          onClick={() => navigate("/projects")}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to projects
        </button>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-0 shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex gap-2 flex-wrap">
                    <Badge variant={DIFFICULTY_COLORS[project.difficulty as keyof typeof DIFFICULTY_COLORS] ?? "secondary"} className="capitalize">
                      {project.difficulty}
                    </Badge>
                    <Badge variant="outline" className="capitalize">{project.status}</Badge>
                    {(project as any).isFeatured && (
                      <Badge className="gap-1 bg-yellow-50 text-yellow-700 border-yellow-200">
                        <Star className="w-3 h-3 fill-yellow-500" /> Featured
                      </Badge>
                    )}
                  </div>
                </div>

                <h1 className="text-2xl font-bold mb-3">{project.title}</h1>
                <p className="text-muted-foreground leading-relaxed">{project.description}</p>

                {project.githubRepo && (
                  <a
                    href={project.githubRepo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-2 text-sm text-primary hover:underline"
                  >
                    <GitPullRequest className="w-4 h-4" />
                    View Repository
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </CardContent>
            </Card>

            {/* Tech Stack */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-primary" /> Tech Stack
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {project.techStack?.map((tech: string) => (
                    <Badge key={tech} variant="secondary" className="text-sm px-3 py-1">{tech}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Tags */}
            {project.tags?.length > 0 && (
              <Card className="border-0 shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Tags</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {project.tags.map((tag: string) => (
                      <Badge key={tag} variant="outline">{tag}</Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Apply */}
            <Card className="border-0 shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm text-muted-foreground">Slots available</span>
                  <div className="flex items-center gap-1.5 text-sm font-medium">
                    <Users className="w-4 h-4" />
                    {(project as any).acceptedCount ?? 0}/{project.slots}
                  </div>
                </div>

                {!currentUser ? (
                  <Link href="/login">
                    <Button className="w-full">Sign in to apply</Button>
                  </Link>
                ) : dbUser?.role !== "student" ? (
                  <div className="text-xs text-muted-foreground text-center py-2">
                    Only students can apply to projects
                  </div>
                ) : alreadyApplied ? (
                  <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 px-3 py-2 rounded-md">
                    <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                    Application submitted
                  </div>
                ) : project.status !== "open" ? (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted px-3 py-2 rounded-md">
                    <AlertCircle className="w-4 h-4" />
                    Applications closed
                  </div>
                ) : (
                  <Button className="w-full" onClick={() => setApplyOpen(true)}>
                    Apply Now
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Org Info */}
            {project.orgName && (
              <Card className="border-0 shadow-sm">
                <CardContent className="p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <Building2 className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Organization</span>
                  </div>
                  <p className="text-sm font-semibold">{project.orgName}</p>
                </CardContent>
              </Card>
            )}

            {/* Mentor */}
            {project.mentorName && (
              <Card className="border-0 shadow-sm">
                <CardContent className="p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <User className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Mentor</span>
                  </div>
                  <p className="text-sm font-semibold">{project.mentorName}</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Apply Dialog */}
      <Dialog open={applyOpen} onOpenChange={setApplyOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Apply to {project.title}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="cover">Cover Letter *</Label>
              <Textarea
                id="cover"
                placeholder="Tell the mentor why you're a great fit, your experience with the tech stack, and what you hope to achieve..."
                rows={6}
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="proposal">Proposal URL (optional)</Label>
              <Input
                id="proposal"
                type="url"
                placeholder="https://docs.google.com/..."
                value={proposalUrl}
                onChange={(e) => setProposalUrl(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setApplyOpen(false)}>Cancel</Button>
            <Button onClick={handleApply} disabled={createApplication.isPending}>
              {createApplication.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Submit Application
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
