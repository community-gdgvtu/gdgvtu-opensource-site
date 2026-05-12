import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft, HelpCircle, ChevronDown } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const FAQS = [
  {
    category: "General",
    items: [
      {
        q: "What is Campus Summer of Code?",
        a: "Campus Summer of Code (CSoC) 2026 is a campus-level open-source contribution program organized by GDG On Campus, inspired by Google Summer of Code. Students contribute to real open-source projects, earn points, and build their developer portfolio.",
      },
      {
        q: "When does the program run?",
        a: "Applications are open until May 25, 2026. The main coding period runs from June 1 to September 30, 2026. Results and certificates are issued after the program ends.",
      },
      {
        q: "Is this an official Google program?",
        a: "No. CSoC 2026 is an independent program organized by GDG On Campus communities. It is inspired by Google Summer of Code but is not affiliated with, endorsed by, or a product of Google.",
      },
      {
        q: "Is there any stipend or payment?",
        a: "CSoC 2026 does not offer monetary stipends. Participants earn points, recognition, certificates, and the experience of contributing to real open-source projects. This is a community-driven program.",
      },
    ],
  },
  {
    category: "Eligibility & Applications",
    items: [
      {
        q: "Who can participate?",
        a: "Students who are currently enrolled at an accredited university, college, or technical institution can participate. You must be at least 18 years old. Mentors and organization admins do not need to be students.",
      },
      {
        q: "How do I apply?",
        a: "Sign in with Google, complete your profile (make sure to add your GitHub username and university), browse the Projects page, and click 'Apply' on any project you're interested in. Fill out the application form explaining your motivation and relevant experience.",
      },
      {
        q: "Can I apply to multiple projects?",
        a: "Yes, you can apply to multiple projects. However, you can only be accepted into one project at a time. Choose wisely based on your skills and the time you can commit.",
      },
      {
        q: "What happens after I apply?",
        a: "Your application goes into 'pending' status. Mentors review applications and update the status to 'accepted', 'rejected', or 'under review'. You'll receive an email notification when your status changes.",
      },
    ],
  },
  {
    category: "Contributions & Points",
    items: [
      {
        q: "How do I earn points?",
        a: "After your application is accepted, submit pull requests to the project's GitHub repository. Then go to the 'Contribute' section in your dashboard, paste the GitHub PR URL, and submit it for review. Mentors review and award points based on the quality and impact of your work.",
      },
      {
        q: "How many points is each contribution worth?",
        a: "Points are awarded at mentor discretion based on complexity and impact — typically 10–100 points per merged PR. Easy bug fixes earn fewer points; major features earn more. Quality matters more than quantity.",
      },
      {
        q: "Do I need my PR to be merged before submitting?",
        a: "Yes. The GitHub PR verifier checks that the PR exists and belongs to the correct project. We recommend submitting PRs that are already merged or in active review. Draft PRs will not be accepted.",
      },
      {
        q: "Can points be revoked?",
        a: "Yes. Points may be revoked if fraud is detected — such as submitting PRs made by others, trivial/spam contributions, or violating the Code of Conduct. All revocations are logged.",
      },
    ],
  },
  {
    category: "Mentors & Organizations",
    items: [
      {
        q: "How do I become a mentor?",
        a: "Contact your GDG On Campus chapter administrators. Mentors are assigned by admins and must be affiliated with a participating organization. Once assigned the mentor role, you can review applications and contributions from your dashboard.",
      },
      {
        q: "How can my organization participate?",
        a: "Go to the Organizations page and click 'Submit Organization'. Fill out the form with your organization's details and open-source projects. An admin will review and approve your submission.",
      },
      {
        q: "Can an organization participate with multiple projects?",
        a: "Yes! Approved organizations can list multiple open-source projects, each with their own slot count, tech stack, and difficulty level.",
      },
    ],
  },
  {
    category: "Technical",
    items: [
      {
        q: "Why can't I sign in with Google?",
        a: "If you see an 'unauthorized domain' error, it means the domain you're accessing CSoC from hasn't been authorized in Firebase. Contact the program administrators — this is a configuration issue, not a problem with your account.",
      },
      {
        q: "Why isn't my GitHub PR being verified?",
        a: "Make sure the PR URL is in the correct format (github.com/owner/repo/pull/number), the PR belongs to the project you applied for, and the PR is publicly visible. Private repositories cannot be verified.",
      },
      {
        q: "I found a bug. How do I report it?",
        a: "Please report bugs through your GDG On Campus chapter's communication channels or directly to the program administrators. See our CONTRIBUTING.md for more details on how to report issues.",
      },
    ],
  },
];

export default function FAQ() {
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
            <div className="w-10 h-10 rounded-xl bg-yellow-50 flex items-center justify-center">
              <HelpCircle className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Frequently Asked Questions</h1>
              <p className="text-sm text-muted-foreground mt-0.5">Everything you need to know about CSoC 2026</p>
            </div>
          </div>
          <p className="text-muted-foreground leading-relaxed">
            Can't find what you're looking for? Reach out to your GDG On Campus chapter administrators.
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-10">
        {FAQS.map((section) => (
          <div key={section.category}>
            <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
              <ChevronDown className="w-4 h-4 text-primary" />
              {section.category}
            </h2>
            <Accordion type="single" collapsible className="space-y-2">
              {section.items.map((item, i) => (
                <AccordionItem
                  key={i}
                  value={`${section.category}-${i}`}
                  className="bg-white rounded-xl border px-5 shadow-xs data-[state=open]:shadow-sm transition-all"
                >
                  <AccordionTrigger className="text-left text-[15px] font-medium text-foreground hover:no-underline py-4">
                    {item.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-[14px] text-muted-foreground leading-relaxed pb-4">
                    {item.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        ))}

        <div className="bg-gradient-to-br from-blue-50 to-green-50 rounded-2xl p-8 border text-center">
          <h3 className="text-lg font-semibold text-foreground mb-2">Still have questions?</h3>
          <p className="text-muted-foreground text-sm mb-5">
            Browse the projects and organizations, or reach out through your GDG On Campus chapter.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/projects">
              <Button className="gap-2">Browse Projects</Button>
            </Link>
            <Link href="/organizations">
              <Button variant="outline" className="gap-2">View Organizations</Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
