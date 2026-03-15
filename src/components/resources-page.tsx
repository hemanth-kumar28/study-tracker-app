'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { resourcesData } from '@/lib/seeded-data';
import { ExternalLink, BookOpen, Search, Youtube, FileText, Video } from 'lucide-react';

// Additional resources grouped by topic
const resourceGroups = [
  {
    category: 'Backend & APIs',
    icon: FileText,
    resources: [
      { topic: 'FastAPI', keyword: 'FastAPI tutorial full project auth deploy', description: 'Full FastAPI project tutorials including authentication and deployment' },
      { topic: 'HTTP Fundamentals', keyword: 'HTTP methods status codes headers tutorial', description: 'HTTP protocol basics including methods, headers, and status codes' },
      { topic: 'REST API Design', keyword: 'REST API design best practices tutorial', description: 'RESTful API design patterns and best practices' },
      { topic: 'JWT Authentication', keyword: 'JWT authentication tutorial OAuth2', description: 'JWT token handling and OAuth2 flows' },
    ],
  },
  {
    category: 'Databases & SQL',
    icon: BookOpen,
    resources: [
      { topic: 'PostgreSQL', keyword: 'postgres explain analyze indexing tutorial production', description: 'PostgreSQL performance tuning and indexing' },
      { topic: 'SQL Query Optimization', keyword: 'SQL query optimization N+1 problem', description: 'Query optimization techniques and N+1 problem solutions' },
      { topic: 'Database Schema Design', keyword: 'database schema design normalization', description: 'Schema design and normalization principles' },
    ],
  },
  {
    category: 'Caching & Queues',
    icon: Search,
    resources: [
      { topic: 'Redis', keyword: 'redis cache patterns tutorial', description: 'Redis caching patterns and data types' },
      { topic: 'RabbitMQ', keyword: 'rabbitmq tutorial exchange queue consumer', description: 'Message queue setup with RabbitMQ' },
      { topic: 'Background Workers', keyword: 'background workers retry pattern tutorial', description: 'Background job processing patterns' },
    ],
  },
  {
    category: 'Containerization & DevOps',
    icon: Video,
    resources: [
      { topic: 'Docker', keyword: 'dockerfile best practices multi stage build tutorial', description: 'Docker best practices and multi-stage builds' },
      { topic: 'Docker Compose', keyword: 'docker compose tutorial multi container', description: 'Multi-container application setup' },
      { topic: 'GitHub Actions', keyword: 'github actions docker build push tutorial', description: 'CI/CD pipeline setup with GitHub Actions' },
    ],
  },
  {
    category: 'Observability',
    icon: Search,
    resources: [
      { topic: 'Prometheus', keyword: 'prometheus fastapi metrics export', description: 'Prometheus metrics integration with FastAPI' },
      { topic: 'Grafana', keyword: 'grafana dashboard tutorial basics', description: 'Grafana dashboard creation and configuration' },
      { topic: 'Structured Logging', keyword: 'structured logging JSON logs tutorial', description: 'JSON logging and log management' },
    ],
  },
  {
    category: 'ML & AI',
    icon: BookOpen,
    resources: [
      { topic: 'scikit-learn', keyword: 'deploy scikit-learn model fastapi docker', description: 'Scikit-learn model deployment with FastAPI' },
      { topic: 'PyTorch', keyword: 'torchscript serve fastapi tutorial', description: 'PyTorch model serving with TorchScript' },
      { topic: 'LangChain', keyword: 'langchain tutorial retriever rag simple project', description: 'LangChain RAG applications' },
      { topic: 'Vector Databases', keyword: 'vector database tutorial semantic search', description: 'Vector database setup for semantic search' },
    ],
  },
  {
    category: 'Data Processing',
    icon: FileText,
    resources: [
      { topic: 'Pandas', keyword: 'pandas tutorial for data cleaning', description: 'Data manipulation and cleaning with Pandas' },
      { topic: 'NumPy', keyword: 'numpy tutorial basics', description: 'Numerical computing fundamentals' },
    ],
  },
];

// Official documentation links
const officialDocs = [
  { name: 'FastAPI', url: 'https://fastapi.tiangolo.com/', description: 'Official FastAPI documentation' },
  { name: 'PostgreSQL', url: 'https://www.postgresql.org/docs/', description: 'PostgreSQL official docs' },
  { name: 'Redis', url: 'https://redis.io/docs/', description: 'Redis documentation' },
  { name: 'Docker', url: 'https://docs.docker.com/', description: 'Docker official documentation' },
  { name: 'GitHub Actions', url: 'https://docs.github.com/en/actions', description: 'GitHub Actions documentation' },
  { name: 'Prometheus', url: 'https://prometheus.io/docs/', description: 'Prometheus monitoring docs' },
  { name: 'Grafana', url: 'https://grafana.com/docs/', description: 'Grafana documentation' },
  { name: 'scikit-learn', url: 'https://scikit-learn.org/stable/', description: 'Scikit-learn documentation' },
  { name: 'PyTorch', url: 'https://pytorch.org/docs/', description: 'PyTorch documentation' },
  { name: 'LangChain', url: 'https://python.langchain.com/docs/', description: 'LangChain documentation' },
];

export function ResourcesPage() {
  const openYouTubeSearch = (keyword: string) => {
    const query = encodeURIComponent(keyword);
    window.open(`https://www.youtube.com/results?search_query=${query}`, '_blank');
  };

  const openGoogleSearch = (keyword: string) => {
    const query = encodeURIComponent(keyword);
    window.open(`https://www.google.com/search?q=${query}`, '_blank');
  };

  return (
    <div className="space-y-4 p-4 md:p-6">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <div className="flex items-center justify-between">
        <h1 id="main-content" className="text-xl font-semibold">Learning Resources</h1>
        <Badge variant="secondary" className="text-xs">
          {resourceGroups.reduce((sum, g) => sum + g.resources.length, 0) + officialDocs.length} resources
        </Badge>
      </div>

      <p className="text-sm text-muted-foreground">
        Curated learning resources for your 12-week study plan. Click on any resource to search on YouTube or view official documentation.
      </p>

      {/* Quick Search Section */}
      <Card className="compact-card border-primary/30 bg-primary/5">
        <CardHeader className="p-0 pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <Youtube className="h-4 w-4 text-red-500" aria-hidden="true" />
            YouTube Quick Search
          </CardTitle>
          <CardDescription className="text-xs">
            Quick access to YouTube searches for all topics
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="flex flex-wrap gap-2">
            {resourcesData.map((resource) => (
              <Button
                key={resource.topic}
                variant="outline"
                size="sm"
                onClick={() => openYouTubeSearch(resource.keyword)}
                className="h-7 text-xs"
              >
                <Search className="h-3 w-3 mr-1" aria-hidden="true" />
                {resource.topic}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Resource Groups */}
      {resourceGroups.map((group) => {
        const IconComponent = group.icon;
        return (
          <Card key={group.category} className="compact-card">
            <CardHeader className="p-0 pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <IconComponent className="h-4 w-4 text-primary" aria-hidden="true" />
                {group.category}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="space-y-2">
                {group.resources.map((resource) => (
                  <div
                    key={resource.topic}
                    className="flex items-start justify-between gap-3 p-2 rounded bg-muted/30 hover:bg-muted/50 transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{resource.topic}</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">{resource.description}</p>
                      <p className="text-[10px] text-muted-foreground/70 mt-1 font-mono">
                        Search: "{resource.keyword}"
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openYouTubeSearch(resource.keyword)}
                        className="h-7 px-2"
                        aria-label={`Search ${resource.topic} on YouTube`}
                        title="Search on YouTube"
                      >
                        <Youtube className="h-3.5 w-3.5 text-red-500" aria-hidden="true" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openGoogleSearch(resource.keyword)}
                        className="h-7 px-2"
                        aria-label={`Search ${resource.topic} on Google`}
                        title="Search on Google"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        );
      })}

      {/* Official Documentation */}
      <Card className="compact-card">
        <CardHeader className="p-0 pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-primary" aria-hidden="true" />
            Official Documentation
          </CardTitle>
          <CardDescription className="text-xs">
            Primary reference documentation for each technology
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
            {officialDocs.map((doc) => (
              <Button
                key={doc.name}
                variant="outline"
                size="sm"
                onClick={() => window.open(doc.url, '_blank')}
                className="h-auto py-2 flex-col items-start gap-0.5 text-left"
                aria-label={`Open ${doc.name} documentation`}
              >
                <span className="text-xs font-medium">{doc.name}</span>
                <span className="text-[10px] text-muted-foreground truncate w-full">
                  {doc.description}
                </span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Study Tips */}
      <Card className="compact-card border-yellow-500/30 bg-yellow-500/5">
        <CardHeader className="p-0 pb-2">
          <CardTitle className="text-sm">Study Tips</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <ul className="text-xs text-muted-foreground space-y-1">
            <li>• Follow the 12-week timeline structure for paced learning</li>
            <li>• Watch tutorials actively - code along with the instructor</li>
            <li>• Read official documentation after video tutorials for deeper understanding</li>
            <li>• Practice each concept with your own mini-projects</li>
            <li>• Use the timer feature to track actual time spent on each topic</li>
            <li>• Mark tasks complete only after you&apos;ve practiced the concept</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
