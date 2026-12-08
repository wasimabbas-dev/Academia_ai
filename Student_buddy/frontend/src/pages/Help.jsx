import { Button, Card } from '../components/ui';
import { Mail, ShieldCheck, BookOpen, ArrowUpRight } from 'lucide-react';

const FAQS = [
  {
    q: 'How do I upload course materials?',
    a: 'Go to Study Materials, click Upload Material, and select a PDF file. The system will process it so you can ask questions using the AI Study Assistant.',
  },
  {
    q: 'How does the AI Study Assistant work?',
    a: 'It uses Retrieval-Augmented Generation (RAG) to answer questions based on your uploaded course materials, with page references and citations.',
  },
  {
    q: 'How do I create a quiz?',
    a: 'Go to Quizzes & Exams, click Generate Quiz, select a course and number of questions, and the AI will generate a quiz from your materials.',
  },
  {
    q: 'How does spaced repetition work?',
    a: "The Revision Center tracks topics you've reviewed and schedules them for future review based on your confidence level.",
  },
];

export default function Help() {
  return (
    <div className="page-container max-w-4xl">
      <div className="page-header mb-8">
        <div>
          <h1 className="page-title">Help &amp; Support</h1>
          <p className="page-description">
            Answers and contact channels for Academia AI.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card>
          <div className="p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-xl bg-forest-100 text-forest-700 flex items-center justify-center shrink-0">
                <BookOpen className="w-4 h-4" />
              </div>
              <h2 className="font-serif font-bold text-base text-ink">
                Frequently Asked Questions
              </h2>
            </div>
            <div className="space-y-4">
              {FAQS.map((faq, i) => (
                <div
                  key={i}
                  className="border-b border-border pb-4 last:border-0 last:pb-0"
                >
                  <h4 className="font-medium text-ink mb-1.5">{faq.q}</h4>
                  <p className="text-body-sm text-mute leading-relaxed">
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card>
          <div className="p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-xl bg-terra-100 text-terra-700 flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4" />
              </div>
              <h2 className="font-serif font-bold text-base text-ink">
                Contact Support
              </h2>
            </div>
            <p className="text-body-sm text-mute mb-5">
              Having trouble? Reach out to our support team and we&apos;ll get
              back to you shortly.
            </p>
            <div className="space-y-2.5">
              <div className="flex items-center gap-3 p-3 rounded-xl border border-border bg-white">
                <div className="w-8 h-8 rounded-lg bg-forest-100 text-forest-700 flex items-center justify-center shrink-0">
                  <Mail className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-ink text-sm truncate">
                    support@academia-ai.edu
                  </p>
                  <p className="text-[10px] text-mute">
                    Typically responds within 24 hours
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl border border-border bg-white">
                <div className="w-8 h-8 rounded-lg bg-sage-200 text-sage-500 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-ink text-sm">Help Center</p>
                  <p className="text-[10px] text-mute">
                    Guides and troubleshooting
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <Card>
        <div className="p-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#6366F1] text-white flex items-center justify-center font-bold text-lg mx-auto mb-4 shadow-md">
            ?
          </div>
          <h3 className="font-serif font-bold text-lg text-ink mb-1.5">
            Still need help?
          </h3>
          <p className="text-body-sm text-mute mb-5 max-w-md mx-auto">
            Submit a support ticket and our team will assist you.
          </p>
          <Button variant="terra">
            <span className="inline-flex items-center gap-2">
              Submit a Ticket
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </Button>
        </div>
      </Card>
    </div>
  );
}