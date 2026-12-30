import MaterialUploadForm from '../../components/forms/MaterialUploadForm';
import { Card } from '../../components/ui';
import { Upload, FileText, Sparkles } from 'lucide-react';

export default function UploadMaterial() {
  return (
    <div className="page-container max-w-2xl">
      <div className="page-header mb-6">
        <div>
          <h1 className="page-title">Upload Material</h1>
          <p className="page-description">
            Upload a PDF, Word document or image to search its text.
          </p>
        </div>
      </div>

      <Card className="!p-6 sm:!p-8">
        <div className="flex items-center gap-3 mb-6 pb-6 border-b border-border">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#6366F1] flex items-center justify-center text-white shadow-md shrink-0">
            <Upload className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="font-serif font-bold text-base text-ink">
              Add study material to your library
            </p>
            <p className="text-[11px] text-mute">
              Files are processed and indexed for the AI Assistant.
            </p>
          </div>
        </div>

        <MaterialUploadForm onSuccess={() => {}} />

        <div className="mt-6 pt-5 border-t border-border grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] text-mute">
          <div className="flex items-center gap-2">
            <FileText className="w-3.5 h-3.5 text-forest-600 shrink-0" />
            <span>PDF, DOCX and images, up to 5 MB</span>
          </div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-terra-600 shrink-0" />
            <span>Instantly available in AI Study Assistant</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
