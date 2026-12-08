import { Link } from 'react-router-dom';
import { useMaterials } from '../../hooks/useMaterials';
import MaterialCard from '../../components/domain/MaterialCard';
import { EmptyState, Button } from '../../components/ui';
import { Spinner } from '../../components/ui/Spinner';
import { Plus, AlertCircle, FileText, Search, Upload } from 'lucide-react';
import { useState } from 'react';
import { useCourses } from '../../hooks/useCourses';

export default function MaterialsList() {
  const { data, loading, error } = useMaterials();
  const { data: courses } = useCourses();
  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [sortNewest, setSortNewest] = useState(true);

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
          <select
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            className="input-field"
            aria-label="Filter by course"
          >
            <option value="">All courses</option>
            {courses.map((course) => (
              <option key={course._id} value={course._id}>
                {course.title}
              </option>
            ))}
          </select>
          <select
            value={sortNewest ? 'newest' : 'oldest'}
            onChange={(e) => setSortNewest(e.target.value === 'newest')}
            className="input-field"
            aria-label="Sort order"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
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
              <MaterialCard key={material._id} material={material} />
            ))}
          </div>
        );
      })()}
    </div>
  );
}