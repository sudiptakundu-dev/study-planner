
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Alert } from '../../components/common/Alert';
import { Button } from '../../components/common/Button';
import { getRoadmaps } from '../../services/roadmapService';

export function MyRoadmapsPage() {
  const navigate = useNavigate();

  const [roadmaps, setRoadmaps] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function fetchRoadmaps() {
      setIsLoading(true);
      setError('');

      try {
        const result = await getRoadmaps();

        if (!isMounted) return;

        if (result.error) {
          setError(result.error);
          return;
        }

        setRoadmaps(result.data);
      } catch {
        if (isMounted) {
          setError('Something went wrong while fetching your roadmaps.');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    fetchRoadmaps();

    return () => {
      isMounted = false;
    };
  }, []);

  function formatDate(date) {
    return new Date(date).toLocaleDateString(undefined, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            My Roadmaps
          </h1>

          <p className="mt-1 text-sm text-slate-600">
            Manage and track all your learning roadmaps in one place.
          </p>
        </div>

        <Button onClick={() => navigate('/roadmaps/new')}>
          + Create Roadmap
        </Button>
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-white py-16">
          <div className="flex items-center gap-3 text-sm text-slate-500">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
            Loading your roadmaps...
          </div>
        </div>
      )}

      {/* Error state */}
      {!isLoading && error && (
        <Alert type="error" title="Unable to load roadmaps">
          {error}
        </Alert>
      )}

      {/* Empty state */}
      {!isLoading && !error && roadmaps.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-indigo-50 text-2xl text-indigo-600">
            ▤
          </div>

          <h2 className="mt-4 text-lg font-semibold text-slate-900">
            No roadmaps yet
          </h2>

          <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">
            Create your first learning roadmap to organize your subjects
            and topics.
          </p>

          <div className="mt-6">
            <Button onClick={() => navigate('/roadmaps/new')}>
              Create Your First Roadmap
            </Button>
          </div>
        </div>
      )}

      {/* Roadmap list */}
      {!isLoading && !error && roadmaps.length > 0 && (
        <>
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-600">
              {roadmaps.length}{' '}
              {roadmaps.length === 1 ? 'roadmap' : 'roadmaps'} found
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {roadmaps.map((roadmap) => (
              <article
                key={roadmap.id}
                className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-200 hover:shadow-md"
              >
                <div className="flex-1">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-lg text-indigo-600">
                    ▤
                  </div>

                  <h2 className="mt-4 text-lg font-semibold text-slate-900">
                    {roadmap.title}
                  </h2>

                  <p className="mt-2 line-clamp-2 min-h-10 text-sm text-slate-500">
                    {roadmap.description || 'No description provided.'}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <p className="text-xs text-slate-400">
                    Created {formatDate(roadmap.created_at)}
                  </p>

                  <Link
                    to={`/roadmaps/${roadmap.id}`}
                    className="text-sm font-semibold text-indigo-600 transition hover:text-indigo-700"
                  >
                    View Roadmap →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
