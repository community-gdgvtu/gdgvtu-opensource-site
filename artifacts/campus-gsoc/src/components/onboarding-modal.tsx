import { useState } from "react";
import { useUpdateMe } from "@workspace/api-client-react";
import { useAuthContext } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Loader2, CheckCircle2, Code2, BookOpen, Building2, X, ArrowRight } from "lucide-react";

type Role = "student" | "mentor" | "org";

interface OnboardingData {
  role: Role;
  university: string;
  yearOfStudy: string;
  githubUsername: string;
  bio: string;
  skillInput: string;
  skills: string[];
}

const ROLE_CARDS: { id: Role; icon: React.ElementType; label: string; sub: string; color: string; bg: string }[] = [
  {
    id: "student",
    icon: Code2,
    label: "Student / Contributor",
    sub: "Contribute to open-source projects, earn points, and build your developer portfolio.",
    color: "#4285F4",
    bg: "#EBF2FF",
  },
  {
    id: "mentor",
    icon: BookOpen,
    label: "Mentor",
    sub: "Guide students, review their contributions, and help them grow as developers.",
    color: "#34A853",
    bg: "#E8F5E9",
  },
  {
    id: "org",
    icon: Building2,
    label: "Organization Representative",
    sub: "Submit your organization to host open-source projects for students to contribute to.",
    color: "#EA4335",
    bg: "#FCE8E6",
  },
];

const YEARS = ["1st year", "2nd year", "3rd year", "4th year", "5th year", "Graduate"];

interface Props {
  onComplete: () => void;
}

export function OnboardingModal({ onComplete }: Props) {
  const { dbUser } = useAuthContext();
  const updateMe = useUpdateMe();
  const { toast } = useToast();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [data, setData] = useState<OnboardingData>({
    role: "student",
    university: "",
    yearOfStudy: "",
    githubUsername: "",
    bio: "",
    skillInput: "",
    skills: [],
  });

  const set = (field: keyof OnboardingData, value: string | string[]) =>
    setData((prev) => ({ ...prev, [field]: value }));

  const addSkill = () => {
    const s = data.skillInput.trim();
    if (s && !data.skills.includes(s) && data.skills.length < 12) {
      set("skills", [...data.skills, s]);
      set("skillInput", "");
    }
  };

  const removeSkill = (skill: string) =>
    set("skills", data.skills.filter((s) => s !== skill));

  const handleComplete = async () => {
    if (!data.university.trim()) {
      toast({ title: "Please enter your university", variant: "destructive" });
      return;
    }

    const role = data.role === "org" ? "student" : data.role;

    try {
      await updateMe.mutateAsync({
        data: {
          university: data.university.trim(),
          yearOfStudy: data.yearOfStudy ? YEARS.indexOf(data.yearOfStudy) + 1 : undefined,
          githubUsername: data.githubUsername.trim() || undefined,
          bio: data.bio.trim() || undefined,
          skills: data.skills,
          role,
        },
      });
      setStep(3);
    } catch {
      toast({ title: "Something went wrong. Please try again.", variant: "destructive" });
    }
  };

  const selectedRole = ROLE_CARDS.find((r) => r.id === data.role)!;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(10,22,40,0.85)" }}>
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden">

        {/* Header */}
        <div className="px-8 pt-8 pb-6" style={{ background: "linear-gradient(135deg,#0a1628,#152744)" }}>
          <div className="flex items-center gap-2 mb-4">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className="h-1.5 rounded-full flex-1 transition-all duration-300"
                style={{ background: step >= s ? "#4285F4" : "rgba(255,255,255,0.2)" }}
              />
            ))}
          </div>
          <p className="text-white/50 text-xs font-medium mb-1 tracking-widest uppercase">
            Step {step} of 3
          </p>
          <h2 className="text-xl font-bold text-white">
            {step === 1 && "Welcome! Who are you?"}
            {step === 2 && "Complete your profile"}
            {step === 3 && "You're all set!"}
          </h2>
          <p className="text-white/60 text-sm mt-1">
            {step === 1 && "Tell us your role in CSoC 2026."}
            {step === 2 && "A few more details to personalize your experience."}
            {step === 3 && "Your profile is ready. Welcome to Campus Summer of Code!"}
          </p>
        </div>

        {/* Body */}
        <div className="p-8">

          {/* ── Step 1: Role Selection ── */}
          {step === 1 && (
            <div className="space-y-3">
              {ROLE_CARDS.map((card) => {
                const active = data.role === card.id;
                return (
                  <button
                    key={card.id}
                    onClick={() => set("role", card.id)}
                    className="w-full text-left rounded-xl border-2 p-4 transition-all duration-150 flex items-start gap-4 group"
                    style={{
                      borderColor: active ? card.color : "#E2E8F0",
                      background: active ? card.bg : "#fff",
                    }}
                  >
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
                      style={{ background: card.color + "22" }}
                    >
                      <card.icon className="w-5 h-5" style={{ color: card.color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm text-foreground flex items-center gap-2">
                        {card.label}
                        {active && (
                          <CheckCircle2 className="w-4 h-4" style={{ color: card.color }} />
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{card.sub}</div>
                    </div>
                  </button>
                );
              })}

              <Button
                className="w-full mt-2 gap-2"
                style={{ background: selectedRole.color }}
                onClick={() => setStep(2)}
              >
                Continue as {selectedRole.label.split("/")[0].trim()}
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          )}

          {/* ── Step 2: Profile Details ── */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium mb-1.5 block">
                  University / Institution <span className="text-destructive">*</span>
                </Label>
                <Input
                  placeholder="e.g. IIT Bombay, Delhi University…"
                  value={data.university}
                  onChange={(e) => set("university", e.target.value)}
                  className="h-10"
                />
              </div>

              <div>
                <Label className="text-sm font-medium mb-1.5 block">Year of Study</Label>
                <div className="flex flex-wrap gap-2">
                  {YEARS.map((y) => (
                    <button
                      key={y}
                      onClick={() => set("yearOfStudy", data.yearOfStudy === y ? "" : y)}
                      className="px-3 py-1.5 text-xs rounded-lg border transition-all"
                      style={
                        data.yearOfStudy === y
                          ? { background: "#4285F4", color: "#fff", borderColor: "#4285F4" }
                          : { background: "#fff", borderColor: "#E2E8F0", color: "#334155" }
                      }
                    >
                      {y}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium mb-1.5 block">GitHub Username</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                    github.com/
                  </span>
                  <Input
                    className="pl-24 h-10"
                    placeholder="yourusername"
                    value={data.githubUsername}
                    onChange={(e) => set("githubUsername", e.target.value)}
                  />
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium mb-1.5 block">Bio</Label>
                <Textarea
                  placeholder="Tell us a bit about yourself and your interests…"
                  value={data.bio}
                  onChange={(e) => set("bio", e.target.value)}
                  className="resize-none text-sm"
                  rows={2}
                />
              </div>

              <div>
                <Label className="text-sm font-medium mb-1.5 block">Skills & Technologies</Label>
                <div className="flex gap-2 mb-2">
                  <Input
                    className="h-9 text-sm flex-1"
                    placeholder="e.g. React, Python, Go…"
                    value={data.skillInput}
                    onChange={(e) => set("skillInput", e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === ",") {
                        e.preventDefault();
                        addSkill();
                      }
                    }}
                  />
                  <Button size="sm" variant="outline" onClick={addSkill} className="h-9 px-3 text-sm">
                    Add
                  </Button>
                </div>
                {data.skills.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {data.skills.map((s) => (
                      <Badge key={s} variant="secondary" className="gap-1 pr-1 text-xs">
                        {s}
                        <button
                          onClick={() => removeSkill(s)}
                          className="ml-0.5 rounded-full hover:bg-black/10 p-0.5"
                        >
                          <X className="w-2.5 h-2.5" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              {data.role === "org" && (
                <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
                  <strong>Next step:</strong> After completing your profile, you can submit your organization application from the dashboard.
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <Button variant="outline" className="flex-1" onClick={() => setStep(1)}>
                  Back
                </Button>
                <Button
                  className="flex-1 gap-2"
                  onClick={handleComplete}
                  disabled={updateMe.isPending}
                  style={{ background: selectedRole.color }}
                >
                  {updateMe.isPending ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</>
                  ) : (
                    <>Save & Continue <ArrowRight className="w-4 h-4" /></>
                  )}
                </Button>
              </div>
            </div>
          )}

          {/* ── Step 3: Success ── */}
          {step === 3 && (
            <div className="text-center py-4">
              <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6" style={{ background: "#E8F5E9" }}>
                <CheckCircle2 className="w-10 h-10" style={{ color: "#34A853" }} />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">Profile Complete!</h3>
              <p className="text-muted-foreground text-sm mb-2">
                Welcome to CSoC 2026, <strong>{dbUser?.name?.split(" ")[0]}</strong>!
              </p>
              <p className="text-muted-foreground text-sm mb-6 leading-relaxed">
                {data.role === "student" && "Browse open-source projects and submit your application. Applications close May 25, 2026."}
                {data.role === "mentor" && "Head to your dashboard — the admin team will confirm your mentor status soon."}
                {data.role === "org" && "Go to your dashboard and submit your organization. An admin will review it shortly."}
              </p>
              <Button className="w-full gap-2" onClick={onComplete} style={{ background: "#4285F4" }}>
                Go to Dashboard <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
