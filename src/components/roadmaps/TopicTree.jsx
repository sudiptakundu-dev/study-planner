
import { useState } from 'react';

export function TopicTree({ topics }) {
  if (!topics?.length) {
    return null;
  }

  return (
    <ul className="space-y-3">
      {topics.map((topic) => (
        <TopicNode key={topic.id} topic={topic} />
      ))}
    </ul>
  );
}

function TopicNode({ topic }) {
  const [isExpanded, setIsExpanded] = useState(false);

  const hasChildren = topic.topics?.length > 0;

  return (
    <li>
      <div className="flex items-start gap-2">
        {hasChildren ? (
          <button
            type="button"
            onClick={() => setIsExpanded((previous) => !previous)}
            aria-expanded={isExpanded}
            aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${topic.name}`}
            className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
          >
            <span aria-hidden="true">
              {isExpanded ? '−' : '+'}
            </span>
          </button>
        ) : (
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center text-slate-400">
            •
          </span>
        )}

        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-slate-800">
            {topic.name}
          </p>

          {topic.description && (
            <p className="mt-0.5 text-sm leading-5 text-slate-500">
              {topic.description}
            </p>
          )}
        </div>
      </div>

      {hasChildren && isExpanded && (
        <div className="ml-3 mt-3 border-l border-slate-200 pl-4">
          <TopicTree topics={topic.topics} />
        </div>
      )}
    </li>
  );
}
