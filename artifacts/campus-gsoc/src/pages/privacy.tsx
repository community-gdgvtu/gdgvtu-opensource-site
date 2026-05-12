import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Shield } from "lucide-react";

const LAST_UPDATED = "May 12, 2026";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-10">
      <h2 className="text-xl font-semibold text-foreground mb-3 pb-2 border-b">{title}</h2>
      <div className="space-y-3 text-muted-foreground leading-relaxed text-[15px]">{children}</div>
    </section>
  );
}

function DataRow({ label, desc }: { label: string; desc: string }) {
  return (
    <div className="flex gap-3 py-2 border-b last:border-0">
      <div className="w-44 shrink-0 font-medium text-foreground text-sm">{label}</div>
      <div className="text-sm text-muted-foreground">{desc}</div>
    </div>
  );
}

export default function Privacy() {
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
            <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center">
              <Shield className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Privacy Policy</h1>
              <p className="text-sm text-muted-foreground mt-0.5">Last updated: {LAST_UPDATED}</p>
            </div>
          </div>
          <p className="text-muted-foreground leading-relaxed">
            We are committed to protecting your privacy. This policy explains what data we collect,
            why we collect it, and how we protect it.
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-3xl mx-auto px-4 py-12">
        <Section title="1. What Data We Collect">
          <p>When you sign in with Google and use CSoC 2026, we collect the following:</p>
          <div className="mt-4 rounded-xl border overflow-hidden bg-white">
            <DataRow label="Name" desc="Your display name from your Google account" />
            <DataRow label="Email address" desc="Used for sending program notifications and updates" />
            <DataRow label="Profile photo" desc="Your Google profile picture, shown on the leaderboard and dashboard" />
            <DataRow label="GitHub username" desc="Provided by you; used to verify pull requests" />
            <DataRow label="University / Institution" desc="Provided by you; used for eligibility verification" />
            <DataRow label="Contribution history" desc="PRs submitted, points earned, application statuses" />
          </div>
          <p className="mt-4">
            We do <strong>not</strong> collect your Google password, payment information, or any sensitive personal
            information beyond what is listed above.
          </p>
        </Section>

        <Section title="2. How We Use Your Data">
          <p>We use the data collected exclusively to:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Authenticate your identity via Google Sign-In</li>
            <li>Display your profile on the leaderboard and within the platform</li>
            <li>Send transactional emails (application updates, contribution reviews, welcome messages)</li>
            <li>Verify GitHub pull requests you submit as contributions</li>
            <li>Calculate and display points and rankings</li>
            <li>Enable mentors and admins to review your applications and contributions</li>
          </ul>
          <p>We do not sell, rent, or share your personal data with third parties for marketing purposes.</p>
        </Section>

        <Section title="3. Data Storage and Security">
          <p>
            Your data is stored in a PostgreSQL database hosted on Replit's infrastructure. Authentication is
            handled by <strong>Google Firebase Authentication</strong>. File uploads (e.g., resumes) are stored
            in <strong>Firebase Storage</strong> with access controls that restrict files to their owners.
          </p>
          <p>
            We use industry-standard security practices including encrypted connections (TLS), token-based
            authentication, and server-side Firebase Admin SDK verification for every authenticated request.
          </p>
        </Section>

        <Section title="4. Third-Party Services">
          <p>CSoC 2026 integrates with the following third-party services:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Google Firebase</strong> — Authentication and file storage</li>
            <li><strong>GitHub API</strong> — Pull request verification (public data only)</li>
            <li><strong>Email (SMTP)</strong> — Sending program notifications</li>
          </ul>
          <p>Each of these services has their own privacy policies. We encourage you to review them.</p>
        </Section>

        <Section title="5. Data Retention">
          <p>
            We retain your account data for the duration of the CSoC 2026 program and up to 12 months after
            its conclusion. You may request deletion of your account at any time by contacting the program
            administrators. Leaderboard data (aggregated, non-personal) may be retained indefinitely.
          </p>
        </Section>

        <Section title="6. Your Rights">
          <p>You have the right to:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Access</strong> — Request a copy of the personal data we hold about you</li>
            <li><strong>Correction</strong> — Update your profile information at any time via the Profile page</li>
            <li><strong>Deletion</strong> — Request deletion of your account and associated data</li>
            <li><strong>Opt-out</strong> — Email notifications can be disabled by not providing an email-enabled account</li>
          </ul>
          <p>
            To exercise these rights, contact your GDG On Campus chapter administrators or use the platform's
            Profile settings.
          </p>
        </Section>

        <Section title="7. Cookies">
          <p>
            CSoC 2026 uses session cookies necessary for authentication. We do not use tracking cookies,
            advertising cookies, or any form of cross-site tracking.
          </p>
        </Section>

        <Section title="8. Children's Privacy">
          <p>
            CSoC 2026 is not directed at children under the age of 18. We do not knowingly collect personal
            information from anyone under 18. If we become aware that a minor has provided us with personal
            information, we will take steps to delete it.
          </p>
        </Section>

        <Section title="9. Changes to This Policy">
          <p>
            We may update this Privacy Policy from time to time. Significant changes will be communicated
            via the platform. The "Last updated" date at the top of this page indicates when this policy
            was last revised.
          </p>
        </Section>

        <Section title="10. Contact">
          <p>
            If you have any privacy concerns or requests, please contact your GDG On Campus chapter
            organizers or reach out through the program's official communication channels.
          </p>
        </Section>

        <div className="flex gap-3 pt-4">
          <Link href="/terms">
            <Button variant="outline">Terms of Service</Button>
          </Link>
          <Link href="/code-of-conduct">
            <Button variant="outline">Code of Conduct</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
