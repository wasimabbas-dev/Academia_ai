export default function SourceCitation({ source }) {
  return (
    <div className="rounded-xl border border-border bg-forest-50/60 p-3 mt-2 text-sm hover:bg-forest-50 transition-colors">
      <div className="flex items-center gap-2 mb-1.5">
        <span className="text-[10px] font-bold text-terra-700 bg-terra-100 px-1.5 py-0.5 rounded">
          [{source.index}]
        </span>
        {source.page && (
          <span className="text-[11px] text-mute font-medium">
            Page {source.page}
          </span>
        )}
        <span className="text-[11px] text-mute truncate flex-1">
          {source.fileName}
        </span>
      </div>
      {source.snippet && (
        <p className="text-[12px] text-ink leading-relaxed line-clamp-3">
          {source.snippet}
        </p>
      )}
    </div>
  );
}