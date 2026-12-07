import { Button, Card } from '../components/ui';
import { Mail, ShieldCheck, FileText, BookOpen } from 'lucide-react';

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
    a: 'The Revision Center tracks topics you\'ve reviewed and schedules them for future review based on your confidence level.',
  },
];

export default function Help() {
  return (
    <div className="page-container max-w-4xl">
      <div className="page-header mb-10">
        <div>
          <h1 className="page-title">Help & Support</h1>
          <p className="page-description">Get help with Academia AI.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <BookOpen className="w-6 h-6 text-terra-500" />
            <h2 className="font-serif font-bold text-lg text-ink">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-5">
            {FAQS.map((faq, i) => (
              <div key={i} className="border-b border-border pb-4 last:border-0">
                <h4 className="font-medium text-ink mb-2">{faq.q}</h4>
                <p className="text-body-sm text-mute">{faq.a}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <Mail className="w-6 h-6 text-forest-500" />
            <h2 className="font-serif font-bold text-lg text-ink">Contact Support</h2>
          </div>
          <p className="text-body-sm text-mute mb-6">
            Having trouble? Reach out to our support team and we\'ll get back to you shortly.
          </p>
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 rounded-xl border border-border bg-white">
              <Mail className="w-4 h-4 text-mute shrink-0" />
              <div>
                <p className="font-medium text-ink">support@academia-ai.edu</p>
                <p className="text-[10px] text-mute">Typically responds within 24 hours</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-xl border border-border bg-white">
              <ShieldCheck className="w-4 h-4 text-mute shrink-0" />
              <div>
                <p className="font-medium text-ink">Help Center</p>
                <p className="text-[10px] text-mute">Guides and troubleshooting</p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <Card className="p-8 text-center">
        <div className="w-12 h-12 rounded-full bg-forest-50 flex items-center justify-center text-forest-600 font-bold text-lg mx-auto mb-4">
          ?
        </div>
        <h3 className="font-serif font-bold text-xl text-ink mb-2">Still need help?</h3>
        <p className="text-body-sm text-mute mb-6">Submit a support ticket and our team will assist you.</p>
        <Button variant="terra">Submit a Ticket</Button>
      </Card>
    </div>
  );
}