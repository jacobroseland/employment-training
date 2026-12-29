import MarkdownDocument from '../../components/MarkdownDocument/MarkdownDocument'
import { learningCatalog } from '../../learning/learningCatalog'
import ArchitectureMap from './components/ArchitectureMap'
import { Navigate, useParams, useSearchParams } from 'react-router'

// Only link back to known portfolio deployments, never an arbitrary return URL.
const portfolioOrigins = [
  'https://jacob-roseland.vercel.app',
  'https://jacob-roseland-d9ym4viju-papachanus-projects.vercel.app',
  'https://jacob-roseland-etjf5obwq-papachanus-projects.vercel.app',
  'https://jacob-roseland-papachanus-projects.vercel.app',
]

function PortfolioReturn({ search }: { search: URLSearchParams }) {
  const referrer = window.document.referrer
  const source = portfolioOrigins.find((origin) =>
    referrer.startsWith(origin + '/'),
  )
  const origin =
    source ?? (search.get('from') === 'portfolio' ? portfolioOrigins[0] : null)
  if (!origin) return null

  return (
    <a className="portfolio-return" href={origin + '/'}>
      <span aria-hidden="true">←</span> Back to Jacob Roseland
    </a>
  )
}

function LearningDocumentPage() {
  const [search] = useSearchParams()
  const { documentId } = useParams()

  const document = learningCatalog.find(
    (catalogDocument) => catalogDocument.id === documentId,
  )

  if (!document) {
    return <Navigate to="/learning" replace />
  }

  return (
    <section className="learning-document" aria-labelledby="learning-title">
      {document.id === 'architecture-overview' && (
        <PortfolioReturn search={search} />
      )}
      <h2 id="learning-title" className="exercise-title">
        {document.title}
      </h2>

      {document.id === 'architecture-overview' && <ArchitectureMap />}

      <MarkdownDocument content={document.content} />
    </section>
  )
}

export default LearningDocumentPage
