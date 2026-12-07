export default function SourceCitation({ source }) {
  return (
    <div className="bg-terra-50 border-l-4 border-terra-500 p-3 mt-2 text-sm rounded-r-md">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-xs font-bold text-terra-700 bg-terra-100 px-1.5 py-0.5 rounded">
          [{source.index}]
        </span>
        {source.page && (
          <span className="text-xs text-mute">Page {source.page}</span>
        )}
        <span className="text-xs text-mute truncate max-w-xs">{source.fileName}</span>
      </div>
      <p className="text-forest-600">{source.snippet}</p>
    </div>
  );
}