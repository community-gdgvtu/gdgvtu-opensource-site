import { useState } from "react";
import { useAuthContext } from "@/lib/auth-context";
import { useCreateContribution, useListApplications, useVerifyGithubPr } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { GitPullRequest, Link2, CheckCircle2, Loader2, ArrowRight } from "lucide-react";
import { Link } from "wouter";

export default function Contribute() {
  const { dbUser } = useAuthContext();
  const { toast } = useToast();

  const [prUrl, setPrUrl] = useState("");
  const [projectId, setProjectId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [prVerified, setPrVerified] = useState<any>(null);

  const { data: applications } = useListApplications(
    { studentId: dbUser?.id, status: "accepted" } as any,
    { query: { enabled: !!dbUser } }
  );

  const verifyPr = useVerifyGithubPr();
  const createContribution = useCreateContribution();

  const handleVerifyPr = async () => {
    if (!prUrl.trim()) return;
    try {
      const result = await verifyPr.mutateAsync({ data: { prUrl } });
      setPrVerified(result);
      if (result.title && !title) setTitle(result.title);
      toast({ title: "PR verified!", description: `${result.state} · ${result.merged ? "Merged" : "Open"}` });
    } catch {
      setPrVerified(null);
      toast({ title: "Could not verify PR", description: "Make sure the PR URL is correct and the repo is public.", variant: "destructive" });
    }
  };

  const handleSubmit = async () => {
    if (!projectId || !prUrl || !title) {
      toast({ title: "Please fill all required fields", variant: "destructive" });
      return;
    }
    try {
      await createContribution.mutateAsync({
        data: { projectId, prUrl, title, description: description || undefined }
      });
      toast({ title: "Contribution submitted!", description: "Your mentor will review it shortly." });
      setPrUrl("");
      setProjectId("");
      setTitle("");
      setDescription("");
      setPrVerified(null);
    } catch {
      toast({ title: "Failed to submit contribution", variant: "destructive" });
    }
  };

  if (!dbUser || dbUser.role !== "student") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Only students can submit contributions.</p>
          <Link href="/dashboard"><Button className="mt-4">Go to Dashboard</Button></Link>
        </div>
      </div>
    );
  }

  const acceptedProjects = applications?.filter((a: any) => a.status === "accepted") ?? [];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-2">Submit a Contribution</h1>
        <p className="text-muted-foreground mb-8">Link your merged pull request to earn points</p>

        {acceptedProjects.length === 0 ? (
          <Card className="border-0 shadow-sm">
            <CardContent className="py-12 text-center">
              <GitPullRequest className="w-12 h-12 mx-auto mb-4 text-muted-foreground/30" />
              <p className="font-medium mb-2">No accepted projects yet</p>
              <p className="text-sm text-muted-foreground mb-4">
                You need to be accepted into a project before submitting contributions
              </p>
              <Link href="/projects">
                <Button className="gap-2">Browse Projects <ArrowRight className="w-4 h-4" /></Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-0 shadow-sm">
            <CardContent className="p-6 space-y-5">
              {/* Project selection */}
              <div className="space-y-2">
                <Label>Project *</Label>
                <Select value={projectId} onValueChange={setProjectId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select your accepted project" />
                  </SelectTrigger>
                  <SelectContent>
                    {acceptedProjects.map((app: any) => (
                      <SelectItem key={app.projectId} value={app.projectId}>
                        {app.projectTitle}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* PR URL + verify */}
              <div className="space-y-2">
                <Label>Pull Request URL *</Label>
                <div className="flex gap-2">
                  <Input
                    placeholder="https://github.com/owner/repo/pull/123"
                    value={prUrl}
                    onChange={(e) => {
                      setPrUrl(e.target.value);
                      setPrVerified(null);
                    }}
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleVerifyPr}
                    disabled={!prUrl || verifyPr.isPending}
                  >
                    {verifyPr.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Link2 className="w-4 h-4" />}
                  </Button>
                </div>

                {prVerified && (
                  <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg text-sm">
                    <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-green-800 truncate">{prVerified.title}</p>
                      <p className="text-green-600 text-xs">
                        {prVerified.state} · {prVerified.merged ? "Merged ✓" : "Not merged yet"}
                        {prVerified.additions !== undefined && ` · +${prVerified.additions} −${prVerified.deletions}`}
                      </p>
                    </div>
                    <Badge variant="secondary" className="text-xs flex-shrink-0">Verified</Badge>
                  </div>
                )}
              </div>

              {/* Title */}
              <div className="space-y-2">
                <Label>Contribution Title *</Label>
                <Input
                  placeholder="What does this PR do?"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label>Description (optional)</Label>
                <Textarea
                  placeholder="Briefly describe what you changed, why it was needed, and what you learned..."
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <Button
                className="w-full gap-2"
                onClick={handleSubmit}
                disabled={createContribution.isPending || !projectId || !prUrl || !title}
              >
                {createContribution.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <GitPullRequest className="w-4 h-4" />}
                Submit Contribution
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
