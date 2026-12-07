import MaterialUploadForm from '../../components/forms/MaterialUploadForm';
import { Card } from '../../components/ui';

export default function UploadMaterial() {
  return (
    <div className="page-container max-w-2xl">
      <div className="page-header mb-6">
        <div>
          <h1 className="page-title">Upload Material</h1>
          <p className="page-description">Upload a PDF to process and ask questions about it.</p>
        </div>
      </div>

      <Card className="p-8">
        <MaterialUploadForm onSuccess={() => {}} />
      </Card>
    </div>
  );
}