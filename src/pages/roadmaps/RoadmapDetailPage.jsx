
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Alert } from '../../components/common/Alert';
import { TopicTree } from '../../components/roadmaps/TopicTree';
import { getRoadmapById } from '../../services/roadmapService';

function getRoadmapStats(subjects) {
  let totalTopics = 0;
  let maxDepth = 0;

  function countTopics(topics, depth) {
    for (const topic of topics) {
      totalTopics += 1;
      maxDepth = Math.max(maxDepth, depth);

      countTopics(topic.topics, depth + 1);
    }
  }

  for (const subject of subjects) {
    countTopics(subject.topics, 1);
  }

  return {
    totalSubjects: subjects.length,
    totalTopics,
    maxDepth,
  };
}

export function RoadmapDetailPage() {
  const { roadmapId } = useParams();

  const [roadmap, setRoadmap] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function fetchRoadmap() {
      setIsLoading(true);
      setError('');

      try {
        const result = await getRoadmapById(roadmapId);

        if (!isMounted) return;

        if (result.error) {
          setError(result.error);
          return;
        }

        setRoadmap(result.data);
      } catch {
        if (isMounted) {
          setError('Something went wrong while fetching this roadmap.');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    fetchRoadmap();

    return () => {
      isMounted = false;
    };
  }, [roadmapId]);

  const stats = roadmap ? getRoadmapStats(roadmap.subjects) : null;

  return (
    <div className="space-y-6">
      {/* Back navigation */}
      <Link
        to="/roadmaps"
        className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700"
      >
        ← Back to My Roadmaps
      </Link>

      {/* Loading state */}
      {isLoading && (
        <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-white py-16">
          <div className="flex items-center gap-3 text-sm text-slate-500">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
            Loading roadmap...
          </div>
        </div>
      )}

      {/* Error state */}
      {!isLoading && error && (
        <Alert type="error" title="Unable to load roadmap">
          {error}
        </Alert>
      )}

      {/* Roadmap content */}
      {!isLoading && !error && roadmap && (
        <>
          {/* Roadmap header */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h1 className="text-2xl font-bold text-slate-900">
              {roadmap.title}
            </h1>

            {roadmap.description && (
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {roadmap.description}
              </p>
            )}

            {/* Roadmap statistics */}
            <div className="mt-6 grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-3">
              <div>
                <p className="text-sm text-slate-500">Subjects</p>
                <p className="mt-1 text-2xl font-bold text-slate-900">
                  {stats.totalSubjects}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">Total Topics</p>
                <p className="mt-1 text-2xl font-bold text-slate-900">
                  {stats.totalTopics}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">Maximum Depth</p>
                <p className="mt-1 text-2xl font-bold text-slate-900">
                  {stats.maxDepth}
                </p>
              </div>
            </div>
          </div>

          {/* Subjects and topics */}
          <section className="space-y-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Learning Structure
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Explore subjects, topics and their subtopics.
              </p>
            </div>

            {roadmap.subjects.map((subject, index) => (
              <article
                key={subject.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <h3 className="text-base font-semibold text-slate-900">
                  {index + 1}. {subject.name}
                </h3>

                {subject.description && (
                  <p className="mt-1 text-sm text-slate-500">
                    {subject.description}
                  </p>
                )}

                <div className="mt-4 border-t border-slate-100 pt-4">
                  <TopicTree topics={subject.topics} />
                </div>
              </article>
            ))}
          </section>
        </>
      )}
    </div>
  );
}
