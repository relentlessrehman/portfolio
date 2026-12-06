import { ProductShowcase } from '../ProductShowcase'

export function MadadSection() {
  return (
    <ProductShowcase
      id="b9"
      categoryLabel="03 · Local-First Study Search"
      title="Madad."
      description="A local-first desktop search engine for university students that makes an entire semester of lecture slides, PDFs, documents, and scanned notes searchable from one place."
      special="Combines keyword and semantic retrieval to help students find relevant learning material without uploading private documents to external services."
      stackLine="Python · C++ · BM25 · Semantic Search"
      outcomes={[
        { value: '11', label: 'Courses indexed' },
        { value: '~39,000', label: 'Notes and slides' },
        { value: '100%', label: 'Local and offline' },
      ]}
      features={[
        {
          title: 'Unified document indexing',
          detail:
            'Search across PDFs, Word documents, lecture slides, and scanned materials from scattered course folders.',
        },
        {
          title: 'Hybrid retrieval',
          detail:
            'Combines lexical and semantic search to retrieve relevant concepts even when you only remember the idea.',
        },
        {
          title: 'Contextual references',
          detail:
            'Locate relevant material quickly through exact document, slide, and page references.',
        },
      ]}
      primaryAction={{
        label: 'Case study →',
        to: '/projects/$slug',
        slug: 'madad',
      }}
      secondaryAction={{
        label: 'Project overview ↗',
        to: '/projects/madad/presentation',
      }}
    />
  )
}
