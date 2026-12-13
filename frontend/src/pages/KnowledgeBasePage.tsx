import { useState } from 'react'
import { Plus } from 'lucide-react'
import { DataTable, PageHeader } from '../components/shared'
import type { DataTableColumn } from '../components/shared'
import type { NewDocumentInput } from '../hooks/useCrmMockStore'
import type { KnowledgeDocument } from '../types/crm'

export interface KnowledgeBasePageProps {
  documents: KnowledgeDocument[]
  onAddDocument: (input: NewDocumentInput) => void
}

export function KnowledgeBasePage({ documents, onAddDocument }: KnowledgeBasePageProps) {
  const [title, setTitle] = useState('')
  const [filename, setFilename] = useState('')
  const [version, setVersion] = useState('1.0')
  const [language, setLanguage] = useState<'Bangla' | 'English' | 'Bilingual'>('Bilingual')

  const columns: DataTableColumn<KnowledgeDocument>[] = [
    {
      key: 'title',
      header: 'Document',
      render: (doc) => (
        <div>
          <p className="font-medium text-white">{doc.title}</p>
          <p className="text-xs text-[#8a8a8a]">{doc.filename}</p>
        </div>
      ),
    },
    {
      key: 'version',
      header: 'Version',
      render: (doc) => <span className="text-xs font-medium text-white">v{doc.version}</span>,
    },
    {
      key: 'language',
      header: 'Language',
      render: (doc) => <span className="text-xs text-gray-300">{doc.language}</span>,
    },
    {
      key: 'effectiveDate',
      header: 'Effective Date',
      render: (doc) => <span className="text-xs text-[#9ca3af]">{doc.effectiveDate}</span>,
    },
    {
      key: 'status',
      header: 'Indexing Status',
      render: (doc) => {
        const isIndexed = doc.processingStatus === 'indexed'
        return (
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
              isIndexed
                ? 'border-[#4ade80]/20 bg-[#4ade80]/10 text-[#4ade80]'
                : 'border-[#fbbf24]/20 bg-[#fbbf24]/10 text-[#fbbf24]'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${isIndexed ? 'bg-[#4ade80]' : 'bg-[#fbbf24]'}`}
              aria-hidden="true"
            />
            <span>
              {doc.processingStatus} ({doc.chunkCount} chunks)
            </span>
          </span>
        )
      },
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Knowledge Base"
        subtitle="Approved, versioned course and policy documents used for grounded RAG answers (zero personal data)."
      />

      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!title.trim() || !filename.trim()) return
          onAddDocument({ title, filename, language, version })
          setTitle('')
          setFilename('')
        }}
        className="rounded-xl border border-[#2a2a2a] bg-[#222222] p-5 space-y-4"
      >
        <h2 className="text-sm font-semibold text-white">Add Approved Document (Mock)</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div>
            <label htmlFor="kb-title" className="block text-[10px] font-bold uppercase tracking-[0.1em] text-[#8a8a8a] mb-1">
              Title
            </label>
            <input
              id="kb-title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Winter Bootcamp FAQ"
              className="w-full h-9 rounded-lg border border-[#3a3a3a] bg-[#2a2a2a] px-3 text-sm text-white"
            />
          </div>
          <div>
            <label htmlFor="kb-filename" className="block text-[10px] font-bold uppercase tracking-[0.1em] text-[#8a8a8a] mb-1">
              Filename
            </label>
            <input
              id="kb-filename"
              required
              value={filename}
              onChange={(e) => setFilename(e.target.value)}
              placeholder="winter-bootcamp-faq.pdf"
              className="w-full h-9 rounded-lg border border-[#3a3a3a] bg-[#2a2a2a] px-3 text-sm text-white"
            />
          </div>
          <div>
            <label htmlFor="kb-lang" className="block text-[10px] font-bold uppercase tracking-[0.1em] text-[#8a8a8a] mb-1">
              Language
            </label>
            <select
              id="kb-lang"
              value={language}
              onChange={(e) => setLanguage(e.target.value as 'Bangla' | 'English' | 'Bilingual')}
              className="w-full h-9 rounded-lg border border-[#3a3a3a] bg-[#2a2a2a] px-2.5 text-sm text-white"
            >
              <option value="Bilingual">Bilingual</option>
              <option value="Bangla">Bangla</option>
              <option value="English">English</option>
            </select>
          </div>
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <label htmlFor="kb-version" className="block text-[10px] font-bold uppercase tracking-[0.1em] text-[#8a8a8a] mb-1">
                Version
              </label>
              <input
                id="kb-version"
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                className="w-full h-9 rounded-lg border border-[#3a3a3a] bg-[#2a2a2a] px-3 text-sm text-white"
              />
            </div>
            <button
              type="submit"
              className="h-9 inline-flex items-center gap-1 px-3.5 rounded-lg bg-[#e8822a] text-xs font-semibold text-[#1a1a1a] hover:bg-[#e8822a]/90 shrink-0"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Index
            </button>
          </div>
        </div>
      </form>

      <DataTable
        columns={columns}
        rows={documents}
        getRowKey={(doc) => doc.id}
        caption="Approved knowledge documents"
      />
    </div>
  )
}
