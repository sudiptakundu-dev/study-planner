
import { supabase } from '../lib/supabase';

export async function importRoadmap(roadmap) {
  if (
    !roadmap ||
    typeof roadmap !== 'object' ||
    Array.isArray(roadmap)
  ) {
    return {
      data: null,
      error: 'A valid roadmap object is required.',
    };
  }

  const { data, error } = await supabase.rpc('import_roadmap', {
    p_roadmap: roadmap,
  });

  if (error) {
    return {
      data: null,
      error: error.message || 'Failed to import roadmap.',
    };
  }

  if (!data) {
    return {
      data: null,
      error: 'Roadmap import failed. No roadmap ID was returned.',
    };
  }

  return {
    data,
    error: null,
  };
}

export async function getRoadmaps() {
  const { data, error } = await supabase
    .from('roadmaps')
    .select('id, title, description, created_at, updated_at')
    .order('created_at', { ascending: false });

  if (error) {
    return {
      data: null,
      error: error.message || 'Failed to fetch roadmaps.',
    };
  }

  return {
    data: data || [],
    error: null,
  };
}


export async function getRoadmapById(roadmapId) {
  // Fetch roadmap details
  const { data: roadmap, error: roadmapError } = await supabase
    .from('roadmaps')
    .select('id, title, description, schema_version, created_at, updated_at')
    .eq('id', roadmapId)
    .maybeSingle();

  if (roadmapError) {
    return {
      data: null,
      error: roadmapError.message || 'Failed to fetch roadmap.',
    };
  }

  if (!roadmap) {
    return {
      data: null,
      error: 'Roadmap not found.',
    };
  }

  // Fetch subjects belonging to this roadmap
  const { data: subjects, error: subjectsError } = await supabase
    .from('subjects')
    .select('id, name, description, position')
    .eq('roadmap_id', roadmapId)
    .order('position', { ascending: true });

  if (subjectsError) {
    return {
      data: null,
      error: subjectsError.message || 'Failed to fetch subjects.',
    };
  }

  // No topics query is needed if there are no subjects
  if (!subjects.length) {
    return {
      data: {
        ...roadmap,
        subjects: [],
      },
      error: null,
    };
  }

  const subjectIds = subjects.map((subject) => subject.id);

  // Fetch all topics belonging to these subjects
  const { data: topics, error: topicsError } = await supabase
    .from('topics')
    .select(
      'id, subject_id, parent_topic_id, name, description, position'
    )
    .in('subject_id', subjectIds)
    .order('position', { ascending: true });

  if (topicsError) {
    return {
      data: null,
      error: topicsError.message || 'Failed to fetch topics.',
    };
  }

  // Create a lookup map for all topics
  const topicMap = new Map();

  const subjectTopicMap = new Map(
    subjects.map((subject) => [subject.id, []])
  );

  for (const topic of topics) {
    topicMap.set(topic.id, {
      ...topic,
      topics: [],
    });
  }

  // Reconstruct the nested topic hierarchy
  for (const topic of topics) {
    const currentTopic = topicMap.get(topic.id);

    if (topic.parent_topic_id) {
      const parentTopic = topicMap.get(topic.parent_topic_id);

      if (parentTopic) {
        parentTopic.topics.push(currentTopic);
      }
    } else {
      subjectTopicMap.get(topic.subject_id).push(currentTopic);
    }
  }

  // Attach topic trees to their respective subjects
  const subjectsWithTopics = subjects.map((subject) => ({
    ...subject,
    topics: subjectTopicMap.get(subject.id),
  }));

  return {
    data: {
      ...roadmap,
      subjects: subjectsWithTopics,
    },
    error: null,
  };
}

