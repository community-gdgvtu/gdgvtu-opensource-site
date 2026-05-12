import { useState } from "react";
import { useAuthContext } from "@/lib/auth-context";
import { useUpdateMe, useGetUserStats } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Github, GraduationCap, Plus, X, Save, Trophy, GitPullRequest } from "lucide-react";
import { Link } from "wouter";

export default function Profile() {
  const { dbUser, currentUser } = useAuthContext();
  const { toast } = useToast();
  const updateMe = useUpdateMe();

  const { data: stats } = useGetUserStats(dbUser?.id ?? "", {
    query: { enabled: !!dbUser?.id }
  });

  const [form, setForm] = useState({
    bio: dbUser?.bio ?? "",
    githubUsername: dbUser?.githubUsername ?? "",
    university: dbUser?.university ?? "",
    yearOfStudy: dbUser?.yearOfStudy?.toString() ?? "",
  });

  const [skills, setSkills] = useState<string[]>(dbUser?.skills ?? []);
  const [newSkill, setNewSkill] = useState("");
  const [saving, setSaving] = useState(false);

  if (!currentUser || !dbUser) {
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground">Please sign in to view your profile.</p>
        <Link href="/login"><Button className="mt-4">Sign in</Button></Link>
      </div>
    );
  }

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateMe.mutateAsync({
        data: {
          bio: form.bio || undefined,
          githubUsername: form.githubUsername || undefined,
          university: form.university || undefined,
          yearOfStudy: form.yearOfStudy ? parseInt(form.yearOfStudy) : undefined,
          skills,
        }
      });
      toast({ title: "Profile updated successfully!" });
    } catch {
      toast({ title: "Failed to update profile", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const addSkill = () => {
    const s = newSkill.trim();
    if (s && !skills.includes(s)) {
      setSkills([...skills, s]);
    }
    setNewSkill("");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        <h1 className="text-3xl font-bold">My Profile</h1>

        {/* Avatar + Stats */}
        <Card className="border-0 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-start gap-6">
              <Avatar className="w-20 h-20">
                <AvatarImage src={dbUser.avatar ?? undefined} />
                <AvatarFallback className="bg-primary text-primary-foreground text-2xl font-bold">
                  {dbUser.name?.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h2 className="text-xl font-bold">{dbUser.name}</h2>
                <p className="text-muted-foreground text-sm">{currentUser.email}</p>
                <Badge variant="secondary" className="mt-2 capitalize">{dbUser.role}</Badge>
              </div>
            </div>

            {stats && (
              <>
                <Separator className="my-5" />
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="flex items-center justify-center gap-1.5 mb-1">
                      <Trophy className="w-4 h-4 text-blue-600" />
                    </div>
                    <div className="text-2xl font-bold">{stats.totalPoints}</div>
                    <div className="text-xs text-muted-foreground">Points</div>
                  </div>
                  <div>
                    <div className="flex items-center justify-center gap-1.5 mb-1">
                      <GitPullRequest className="w-4 h-4 text-green-600" />
                    </div>
                    <div className="text-2xl font-bold">{stats.approvedContributions}</div>
                    <div className="text-xs text-muted-foreground">Merged PRs</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold">#{stats.rank}</div>
                    <div className="text-xs text-muted-foreground">Rank</div>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Edit Form */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Edit Profile</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="bio">Bio</Label>
              <Textarea
                id="bio"
                placeholder="Tell others about yourself, your interests, and what you're working on..."
                rows={3}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="github" className="flex items-center gap-2">
                  <Github className="w-3.5 h-3.5" /> GitHub Username
                </Label>
                <Input
                  id="github"
                  placeholder="octocat"
                  value={form.githubUsername}
                  onChange={(e) => setForm({ ...form, githubUsername: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="university" className="flex items-center gap-2">
                  <GraduationCap className="w-3.5 h-3.5" /> University
                </Label>
                <Input
                  id="university"
                  placeholder="IIT Bombay"
                  value={form.university}
                  onChange={(e) => setForm({ ...form, university: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="year">Year of Study</Label>
              <Input
                id="year"
                type="number"
                min={1}
                max={6}
                placeholder="2"
                className="w-32"
                value={form.yearOfStudy}
                onChange={(e) => setForm({ ...form, yearOfStudy: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label>Skills</Label>
              <div className="flex flex-wrap gap-2 mb-3">
                {skills.map((skill) => (
                  <Badge key={skill} variant="secondary" className="gap-1.5 pr-1">
                    {skill}
                    <button
                      onClick={() => setSkills(skills.filter((s) => s !== skill))}
                      className="hover:text-destructive transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  placeholder="Add a skill (React, Python...)"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addSkill()}
                  className="max-w-xs"
                />
                <Button type="button" variant="outline" size="icon" onClick={addSkill}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <Button onClick={handleSave} disabled={saving} className="gap-2">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save Profile
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
