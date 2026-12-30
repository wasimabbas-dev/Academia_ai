import { Link } from 'react-router-dom';
import { useMaterials } from '../../hooks/useMaterials';
import MaterialCard from '../../components/domain/MaterialCard';
import { EmptyState, Button, Modal } from '../../components/ui';
import { Spinner } from '../../components/ui/Spinner';
import { Plus, AlertCircle, FileText, Search, Upload, X, BookOpen } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useCourses } from '../../hooks/useCourses';
import { materialAPI } from '../../api/materials';
import { useToast } from '../../components/ui/Toast';

export default function MaterialsList() {
  const { data, loading, error, refetch } = useMaterials();
  const { data: courses } = useCourses();
  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [sortNewest, setSortNewest] = useState(true);
  const [previewMaterial, setPreviewMaterial] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [previewText, setPreviewText] = useState('');
  const [previewError, setPreviewError] = useState('');
  const [previewLoading, setPreviewLoading] = useState(false);
  const [openingId, setOpeningId] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const { addToast } = useToast();

  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);

  const closePreview = () => {
    setPreviewMaterial(null);
    setPreviewUrl('');
    setPreviewText('');
    setPreviewError('');
  };

  const openMaterial = async (material) => {
    setOpeningId(material._id);
    setPreviewMaterial(material);
    setPreviewLoading(true);
    setPreviewError('');
    setPreviewUrl('');
    setPreviewText('');
    try {
      if (/\.docx$/i.test(material.fileName || '')) {
        const { data } = await materialAPI.getText(material._id);
        setPreviewText(data.text || 'No extracted text is available for this document.');
        return;
      }
      const response = await materialAPI.openFile(material._id);
      setPreviewUrl(URL.createObjectURL(response.data));
    } catch (err) {
      if (err.response?.status === 404) {
        try {
          const { data } = await materialAPI.getText(material._id);
          setPreviewText(data.text || 'No extracted text is available for this material.');
          addToast('This older upload has no saved PDF file. Showing its extracted text.', 'info');
        } catch (textError) {
          setPreviewError(textError.response?.data?.message || 'Could not open this study material.');
        }
      } else {
        setPreviewError(err.response?.data?.message || 'Could not open this study material.');
      }
    } finally {
      setPreviewLoading(false);
      setOpeningId('');
    }
  };

  const deleteMaterial = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await materialAPI.delete(deleteTarget._id);
      setDeleteTarget(null);
      await refetch();
      addToast('Study material deleted.', 'success');
    } catch (err) { addToast(err.response?.data?.message || 'Could not delete this material.', 'error'); }
    finally { setDeleting(false); }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="flex flex-col items-center justify-center h-96 gap-3">
          <Spinner size="w-8 h-8" />
          <p className="text-body-sm text-mute">Loading materials…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="flex flex-col items-center justify-center text-center py-20">
          <div className="w-16 h-16 rounded-full bg-error-light flex items-center justify-center text-error-dark mb-4">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-semibold text-ink mb-2">
            Unable to load materials
          </h3>
          <p className="text-body-sm text-mute mb-6">{error}</p>
          <Button variant="primary" onClick={() => window.location.reload()}>
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Materials</h1>
          <p className="page-description">
            {data.length > 0
              ? `${data.length} ${data.length === 1 ? 'PDF' : 'PDFs'} uploaded`
              : 'Your uploaded PDF course materials.'}
          </p>
        </div>
        <Link to="/materials/upload">
          <Button variant="primary">
            <span className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Upload Material
            </span>
          </Button>
        </Link>
      </div>

      {data.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-mute pointer-events-none" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-10"
              placeholder="Search materials…"
              aria-label="Search materials"
            />
          </div>
          <label className="min-w-0"><span className="sr-only">Filter materials by course</span><select value={courseFilter} onChange={(event) => setCourseFilter(event.target.value)} className="input-field min-h-12 !py-2.5"><option value="">All courses</option>{courses.map((course) => <option key={course._id} value={course._id}>{course.title}{course.code ? ` · ${course.code}` : ''}</option>)}</select></label>
          <div className="flex min-h-[48px] items-center justify-between gap-2 rounded-xl border border-border bg-white p-1" role="group" aria-label="Sort materials by upload date">
            <span className="pl-2 text-xs text-mute">Sort</span>
            <div className="inline-flex rounded-lg bg-slate-50 p-1">
              <button type="button" aria-pressed={sortNewest} onClick={() => setSortNewest(true)} className={'min-h-9 rounded-md px-3 text-xs font-medium ' + (sortNewest ? 'bg-white text-forest-800 shadow-sm' : 'text-mute')}>Newest</button>
              <button type="button" aria-pressed={!sortNewest} onClick={() => setSortNewest(false)} className={'min-h-9 rounded-md px-3 text-xs font-medium ' + (!sortNewest ? 'bg-white text-forest-800 shadow-sm' : 'text-mute')}>Oldest</button>
            </div>
          </div>
        </div>
      )}

      {(() => {
        const visible = data
          .filter((material) =>
            material.fileName?.toLowerCase().includes(search.toLowerCase())
          )
          .filter(
            (material) =>
              !courseFilter ||
              (material.course?._id || material.course) === courseFilter
          )
          .sort((a, b) =>
            sortNewest
              ? new Date(b.createdAt) - new Date(a.createdAt)
              : new Date(a.createdAt) - new Date(b.createdAt)
          );

        if (data.length === 0) {
          return (
            <EmptyState
              title="No materials yet"
              subtitle="Upload your first PDF to start chatting with it via the AI Assistant."
              action={{
                label: 'Upload Material',
                onClick: () => {
                  window.location.href = '/materials/upload';
                },
              }}
              icon={<Upload className="w-12 h-12 text-forest-700" />}
            />
          );
        }

        if (visible.length === 0) {
          return (
            <EmptyState
              title="No matching materials"
              subtitle="Try a different search or course filter."
              icon={<FileText className="w-12 h-12 text-mute" />}
            />
          );
        }

        return (
          <div className="card-grid">
            {visible.map((material) => (
              <MaterialCard key={material._id} material={material} onOpen={openMaterial} onDelete={setDeleteTarget} opening={openingId === material._id} />
            ))}
          </div>
        );
      })()}

      <Modal isOpen={Boolean(previewMaterial)} onClose={closePreview}>
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-border">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-ink truncate">{previewMaterial?.fileName || 'Study material'}</h2>
            <p className="text-xs text-mute mt-1">{previewMaterial?.course?.title || 'Course material'}</p>
          </div>
          <button type="button" onClick={closePreview} aria-label="Close material preview" className="rounded-lg p-2 text-mute hover:bg-forest-50 hover:text-ink"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-3 sm:p-5">
          {previewLoading ? (
            <div className="h-[65vh] flex flex-col items-center justify-center gap-3 text-sm text-mute"><Spinner size="w-8 h-8" />Loading material…</div>
          ) : previewUrl ? (
            <iframe title={`PDF preview: ${previewMaterial?.fileName || 'study material'}`} src={previewUrl} className="w-full h-[72vh] rounded-xl border border-border bg-white" />
          ) : previewText ? (
            <div className="h-[72vh] overflow-y-auto rounded-xl border border-border bg-white p-5 sm:p-7">
              <div className="mb-4 rounded-xl bg-warning-light/50 px-4 py-3 text-sm text-warning-text">Showing the extracted text saved with this material.</div>
              <div className="flex items-center gap-2 text-xs text-mute mb-4"><BookOpen className="w-4 h-4" /> {previewMaterial?.pageCount || 0} pages · extracted text</div>
              <pre className="whitespace-pre-wrap font-sans text-sm leading-7 text-ink">{previewText}</pre>
            </div>
          ) : (
            <div className="h-[45vh] flex items-center justify-center text-center"><p className="max-w-md text-sm text-error-text">{previewError || 'Unable to load this file.'}</p></div>
          )}
        </div>
      </Modal>
      <Modal isOpen={Boolean(deleteTarget)} onClose={() => !deleting && setDeleteTarget(null)}>
        <div className="p-6 sm:p-7"><div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-error-light text-error-dark"><FileText className="h-5 w-5" /></div><h2 className="text-xl font-semibold text-ink">Delete this PDF?</h2><p className="mt-2 break-words text-sm text-mute">{deleteTarget?.fileName} and its stored source text will be removed from this course.</p><div className="mt-7 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><Button variant="secondary" disabled={deleting} onClick={() => setDeleteTarget(null)}>Cancel</Button><Button variant="danger" disabled={deleting} onClick={deleteMaterial}>{deleting ? 'Deleting…' : 'Delete material'}</Button></div></div>
      </Modal>
    </div>
  );
}
