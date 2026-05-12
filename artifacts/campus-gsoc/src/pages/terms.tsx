import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft, FileText } from "lucide-react";

const LAST_UPDATED = "May 12, 2026";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-10">
      <h2 className="text-xl font-semibold text-foreground mb-3 pb-2 border-b">{title}</h2>
      <div className="space-y-3 text-muted-foreground leading-relaxed text-[15px]">{children}</div>
    </section>
  );
}

export default function Terms() {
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
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Terms of Service</h1>
              <p className="text-sm text-muted-foreground mt-0.5">Last updated: {LAST_UPDATED}</p>
            </div>
          </div>
          <p className="text-muted-foreground leading-relaxed">
            By participating in Campus Summer of Code 2026 ("CSoC 2026"), you agree to these Terms of Service.
            Please read them carefully.
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-3xl mx-auto px-4 py-12">
        <Section title="1. Program Overview">
          <p>
            Campus Summer of Code 2026 (CSoC 2026) is an open-source contribution program organized by GDG On Campus,
            inspired by Google Summer of Code. The program runs from <strong>June 1 to September 30, 2026</strong>,
            with an application window open until <strong>May 25, 2026</strong>.
          </p>
          <p>
            CSoC 2026 is a student program. Participants must be currently enrolled at an accredited educational
            institution to be eligible as students. Mentors and organization administrators are not subject to this requirement.
          </p>
        </Section>

        <Section title="2. Eligibility">
          <p>To participate as a student, you must:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Be at least 18 years of age (or the age of majority in your jurisdiction)</li>
            <li>Be currently enrolled in an accredited university, college, or technical institution</li>
            <li>Have a valid Google account for authentication</li>
            <li>Agree to these Terms and the <Link href="/code-of-conduct" className="text-primary hover:underline">Code of Conduct</Link></li>
            <li>Not have been previously banned from CSoC or related GDG programs</li>
          </ul>
        </Section>

        <Section title="3. Account and Authentication">
          <p>
            CSoC 2026 uses Google Sign-In via Firebase Authentication. You are responsible for maintaining the
            security of your Google account. We do not store your Google password.
          </p>
          <p>
            You agree to provide accurate information in your profile, including your real name, university affiliation,
            and GitHub username. Impersonation or providing false information may result in disqualification.
          </p>
        </Section>

        <Section title="4. Contributions and Points">
          <p>
            Points are awarded at the discretion of project mentors based on the quality, complexity, and impact of
            your contributions. Points are non-transferable and have no cash value.
          </p>
          <p>
            To submit a contribution, you must link a real GitHub Pull Request. PRs must be submitted to the
            approved project's repository. Submitting PRs to unrelated repositories, or claiming PRs made by others,
            will result in immediate disqualification.
          </p>
          <p>
            The program organizers reserve the right to revoke points if fraud, plagiarism, or misconduct is detected.
          </p>
        </Section>

        <Section title="5. Intellectual Property">
          <p>
            Contributions made through CSoC 2026 are subject to the license of the respective open-source project.
            By contributing, you grant the project organization a perpetual, royalty-free license to use your contribution
            under the project's existing license.
          </p>
          <p>
            You retain copyright over your original contributions. CSoC 2026 does not claim ownership of code you write.
          </p>
        </Section>

        <Section title="6. Code of Conduct">
          <p>
            All participants must adhere to our <Link href="/code-of-conduct" className="text-primary hover:underline">Code of Conduct</Link>.
            Violations may result in warnings, point deductions, temporary suspension, or permanent ban from the program,
            at the sole discretion of the program administrators.
          </p>
        </Section>

        <Section title="7. Certificates and Recognition">
          <p>
            Participants who meet the minimum contribution threshold (as determined by program admins) will receive
            a digital certificate of participation. Top contributors may receive additional recognition.
          </p>
          <p>
            Certificates are issued at the end of the program and are subject to final review of contributions for
            integrity and compliance.
          </p>
        </Section>

        <Section title="8. Privacy">
          <p>
            Your use of CSoC 2026 is also governed by our <Link href="/privacy" className="text-primary hover:underline">Privacy Policy</Link>.
            By using the platform, you consent to the collection and use of data as described therein.
          </p>
        </Section>

        <Section title="9. Disclaimers">
          <p>
            CSoC 2026 is provided "as is" without any warranties. GDG On Campus is not liable for any damages
            arising from participation in the program, including but not limited to loss of data, missed deadlines,
            or technical issues.
          </p>
          <p>
            The program schedule, point values, and eligibility criteria are subject to change at any time with
            reasonable notice to participants.
          </p>
        </Section>

        <Section title="10. Contact">
          <p>
            If you have questions about these Terms, please reach out to your GDG On Campus chapter organizers
            or contact the program administrators through the platform.
          </p>
        </Section>

        <div className="flex gap-3 pt-4">
          <Link href="/privacy">
            <Button variant="outline" className="gap-2">Privacy Policy</Button>
          </Link>
          <Link href="/code-of-conduct">
            <Button variant="outline" className="gap-2">Code of Conduct</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
