import { BookOpen, FileText } from 'lucide-react'
import type { EvidenceChunk } from '../../types/crm'
import { AIBadge } from './AIBadge'

export interface EvidencePanelProps {
  chunks: EvidenceChunk[]
  title?: string
}

export function EvidencePanel({
  chunks,
  title = 'Knowledge-Base Sources Used',
}: EvidencePanelProps) {
  return (
    <section
      aria-label={title}
      className="rounded-xl border border-[#2a2a2a] bg-[#1a1a1a] p-4 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#8a8a8a] flex items-center gap-1.5">
          <BookOpen className="h-3.5 w-3.5 text-[#e8822a]" aria-hidden="true" />
          <span>{title}</span>
        </h3>
        <AIBadge label={`${chunks.length} source${chunks.length === 1 ? '' : 's'}`} compact />
      </div>

      {chunks.length === 0 ? (
        <p className="text-xs text-[#9ca3af]">
          No approved knowledge-base passages met the relevance threshold for this draft.
        </p>
      ) : (
        <ul className="space-y-2.5">
          {chunks.map((chunk) => (
            <li
              key={chunk.id}
              className="rounded-lg border border-[#2a2a2a] bg-[#222222] p-3 space-y-1.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-medium text-white flex items-center gap-1.5 min-w-0">
                  <FileText className="h-3.5 w-3.5 text-[#e8822a] shrink-0" aria-hidden="true" />
                  <span className="truncate">{chunk.documentTitle}</span>
                </span>
                <span className="text-[11px] text-[#9ca3af] shrink-0">
                  v{chunk.version} · p.{chunk.page} · {Math.round(chunk.relevanceScore * 100)}% match
                </span>
              </div>
              <p className="text-xs text-gray-300 bangla-prose">&ldquo;{chunk.text}&rdquo;</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
