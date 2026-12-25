import { useState } from 'react';

function TopicNode({ topic }) {
  const [isExpanded, setIsExpanded] = useState(false);

  const hasChildren = topic.topics.length > 0;

  return (
    <li className="space-y-2">
      <div className="flex items-start gap-2">
        {hasChildren ? (
          <button
            type="button"
            onClick={() => setIsExpanded((previous) => !previous)}
            aria-expanded={isExpanded}
            className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${topic.name}`}
          >
            <span aria-hidden="true">{isExpanded ? '−' : '+'}</span>
          </button>
        ) : (
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center text-slate-400">
            •
          </span>
        )}

        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-800">
            {topic.name}
          </p>

          {topic.description && (
            <p className="mt-0.5 text-sm text-slate-500">
              {topic.description}
            </p>
          )}
        </div>
      </div>

      {hasChildren && isExpanded && (
        <ul className="ml-3 space-y-3 border-l border-slate-200 pl-4">
          {topic.topics.map((childTopic, index) => (
            <TopicNode
              key={`${childTopic.name}-${index}`}
              topic={childTopic}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

function getRoadmapStats(roadmap) {
  let totalTopics = 0;
  let maxDepth = 0;

  function countTopics(topics, depth) {
    for (const topic of topics) {
      totalTopics += 1;
      maxDepth = Math.max(maxDepth, depth);

      countTopics(topic.topics, depth + 1);
    }
  }

  for (const subject of roadmap.subjects) {
    countTopics(subject.topics, 1);
  }

  return {
    totalSubjects: roadmap.subjects.length,
    totalTopics,
    maxDepth,
  };
}

export function RoadmapPreview({ roadmap }) {
  const stats = getRoadmapStats(roadmap);

  return (
    <section className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-900">
          Roadmap Preview
        </h2>

        <p className="mt-1 text-sm text-slate-600">
          Review your roadmap structure before importing it.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-500">Subjects</p>

          <p className="mt-1 text-2xl font-bold text-slate-900">
            {stats.totalSubjects}
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-500">Total Topics</p>

          <p className="mt-1 text-2xl font-bold text-slate-900">
            {stats.totalTopics}
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-500">Maximum Depth</p>

          <p className="mt-1 text-2xl font-bold text-slate-900">
            {stats.maxDepth}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5">
          <h3 className="text-lg font-semibold text-slate-900">
            {roadmap.title}
          </h3>

          {roadmap.description && (
            <p className="mt-1 text-sm text-slate-600">
              {roadmap.description}
            </p>
          )}
        </div>

        <div className="space-y-5">
          {roadmap.subjects.map((subject, index) => (
            <section
              key={`${subject.name}-${index}`}
              className="rounded-lg border border-slate-200 p-4"
            >
              <h4 className="font-semibold text-slate-900">
                {index + 1}. {subject.name}
              </h4>

              {subject.description && (
                <p className="mt-1 text-sm text-slate-500">
                  {subject.description}
                </p>
              )}

              <ul className="mt-4 space-y-3">
                {subject.topics.map((topic, topicIndex) => (
                  <TopicNode
                    key={`${topic.name}-${topicIndex}`}
                    topic={topic}
                  />
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
