import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Heart } from "lucide-react";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-10">
      <h2 className="text-xl font-semibold text-foreground mb-3 pb-2 border-b">{title}</h2>
      <div className="space-y-3 text-muted-foreground leading-relaxed text-[15px]">{children}</div>
    </section>
  );
}

export default function CodeOfConduct() {
  return (
    <div className="min-h-screen bg-gray-50/50">
      {/* Hero */}
      <div className="bg-white border-b">
        <div className="max-w-3xl mx-auto px-4 py-12">
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-2 mb-6 -ml-2 text-muted-foreground">
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </Button>
          </Link>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-pink-50 flex items-center justify-center">
              <Heart className="w-5 h-5 text-pink-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Code of Conduct</h1>
              <p className="text-sm text-muted-foreground mt-0.5">Adopted from the Contributor Covenant v2.1</p>
            </div>
          </div>
          <p className="text-muted-foreground leading-relaxed">
            All participants in Campus Summer of Code 2026 are expected to follow this Code of Conduct.
            We are committed to providing a welcoming and harassment-free experience for everyone.
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-3xl mx-auto px-4 py-12">
        {/* Our Pledge */}
        <div className="bg-gradient-to-br from-blue-50 to-green-50 rounded-2xl p-8 mb-10 border">
          <h2 className="text-xl font-bold text-foreground mb-3">Our Pledge</h2>
          <p className="text-[15px] text-foreground/80 leading-relaxed">
            We as members, contributors, and leaders pledge to make participation in CSoC 2026 a
            harassment-free experience for everyone, regardless of age, body size, visible or invisible
            disability, ethnicity, sex characteristics, gender identity and expression, level of experience,
            education, socio-economic status, nationality, personal appearance, race, caste, color, religion,
            or sexual identity and orientation.
          </p>
          <p className="text-[15px] text-foreground/80 leading-relaxed mt-3">
            We pledge to act and interact in ways that contribute to an open, welcoming, diverse, inclusive,
            and healthy community.
          </p>
        </div>

        <Section title="Our Standards">
          <p>Examples of behavior that contributes to a positive environment:</p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Demonstrating empathy and kindness toward other people</li>
            <li>Being respectful of differing opinions, viewpoints, and experiences</li>
            <li>Giving and gracefully accepting constructive feedback</li>
            <li>Accepting responsibility and apologizing to those affected by our mistakes</li>
            <li>Focusing on what is best not just for us as individuals, but for the overall community</li>
            <li>Helping fellow students understand concepts and debug issues</li>
          </ul>
          <p className="mt-4">Examples of unacceptable behavior:</p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>The use of sexualized language or imagery, and sexual attention or advances of any kind</li>
            <li>Trolling, insulting or derogatory comments, and personal or political attacks</li>
            <li>Public or private harassment</li>
            <li>Publishing others' private information without explicit permission</li>
            <li>Plagiarizing code, claiming others' pull requests as your own, or gaming the points system</li>
            <li>Other conduct which could reasonably be considered inappropriate in a professional setting</li>
          </ul>
        </Section>

        <Section title="Enforcement Responsibilities">
          <p>
            Program administrators and mentors are responsible for clarifying and enforcing our standards of
            acceptable behavior. They will take appropriate and fair corrective action in response to any
            behavior they deem inappropriate, threatening, offensive, or harmful.
          </p>
          <p>
            Program administrators have the right and responsibility to remove, edit, or reject contributions,
            applications, comments, and other interactions that are not aligned to this Code of Conduct.
            Reasons for moderation decisions will be communicated when appropriate.
          </p>
        </Section>

        <Section title="Scope">
          <p>
            This Code of Conduct applies within all program spaces — including the CSoC 2026 platform,
            GitHub repositories of participating projects, Discord or communication channels, and any
            events or meetups associated with the program.
          </p>
          <p>
            It also applies when an individual is officially representing the community in public spaces —
            for example, using an official email address, posting via an official social media account, or
            acting as an appointed representative at an online or offline event.
          </p>
        </Section>

        <Section title="Enforcement Guidelines">
          <p>
            Program administrators will follow these Community Impact Guidelines in determining the consequences
            for any action deemed to violate this Code of Conduct:
          </p>

          {[
            {
              level: "1. Correction",
              color: "border-blue-200 bg-blue-50",
              impact: "Minor — Inappropriate language or unprofessional behavior",
              consequence: "A private written warning from administrators, providing clarity around the nature of the violation and an explanation of why the behavior was inappropriate.",
            },
            {
              level: "2. Warning",
              color: "border-yellow-200 bg-yellow-50",
              impact: "Moderate — A violation through a single incident or series of actions",
              consequence: "A warning with consequences for continued behavior. No interaction with the people involved for a specified period. Violating these terms may lead to a temporary or permanent ban.",
            },
            {
              level: "3. Temporary Ban",
              color: "border-orange-200 bg-orange-50",
              impact: "Serious — A serious violation of community standards",
              consequence: "A temporary ban from any interaction or public communication with the program for a specified period. No public or private interaction with the people involved is allowed during this period.",
            },
            {
              level: "4. Permanent Ban",
              color: "border-red-200 bg-red-50",
              impact: "Severe — Demonstrating a pattern of violations or egregious behavior",
              consequence: "A permanent ban from any public interaction within the program. Points are forfeited and any certificates or awards are revoked.",
            },
          ].map((item) => (
            <div key={item.level} className={`rounded-xl border p-5 mb-4 ${item.color}`}>
              <h3 className="font-semibold text-foreground mb-2">{item.level}</h3>
              <p className="text-sm mb-1"><strong>Community Impact:</strong> {item.impact}</p>
              <p className="text-sm"><strong>Consequence:</strong> {item.consequence}</p>
            </div>
          ))}
        </Section>

        <Section title="Reporting">
          <p>
            If you witness or experience behavior that violates this Code of Conduct, please report it to
            the program administrators immediately. All reports will be reviewed and investigated promptly
            and fairly, and the privacy of the reporter will be respected.
          </p>
          <p>
            You can report violations by contacting your GDG On Campus chapter organizers or by reaching
            out to administrators through the platform's official channels.
          </p>
        </Section>

        <Section title="Attribution">
          <p>
            This Code of Conduct is adapted from the{" "}
            <a href="https://www.contributor-covenant.org" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
              Contributor Covenant
            </a>
            , version 2.1. Community Impact Guidelines were inspired by Mozilla's code of conduct enforcement ladder.
          </p>
        </Section>

        <div className="flex gap-3 pt-4">
          <Link href="/terms">
            <Button variant="outline">Terms of Service</Button>
          </Link>
          <Link href="/privacy">
            <Button variant="outline">Privacy Policy</Button>
          </Link>
          <Link href="/faq">
            <Button variant="outline">FAQ</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
