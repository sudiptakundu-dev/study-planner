const MAX_TOPIC_DEPTH = 20;
const MAX_TOTAL_TOPICS = 2000;
const MAX_JSON_SIZE = 1024 * 1024;

export function parseRoadmapJson(jsonText) {
  if (typeof jsonText !== 'string') {
    return {
      data: null,
      error: 'Please enter your roadmap JSON.',
    };
  }

  if (new Blob([jsonText]).size > MAX_JSON_SIZE) {
    return {
      data: null,
      error: 'Roadmap JSON cannot exceed 1 MB.',
    };
  }

  if (!jsonText.trim()) {
    return {
      data: null,
      error: 'Please enter your roadmap JSON.',
    };
  }

  let parsedData;

  try {
    parsedData = JSON.parse(jsonText);
  } catch {
    return {
      data: null,
      error: 'Invalid JSON syntax. Please check your input.',
    };
  }

  if (
    typeof parsedData !== 'object' ||
    parsedData === null ||
    Array.isArray(parsedData)
  ) {
    return {
      data: null,
      error: 'Roadmap must be a valid JSON object.',
    };
  }

  return {
    data: parsedData,
    error: null,
  };
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isValidOptionalDescription(value) {
  return value === undefined || typeof value === 'string';
}

export function validateRoadmapStructure(roadmap) {
  if (!isNonEmptyString(roadmap.title)) {
    return 'Roadmap title is required.';
  }

  if (!isValidOptionalDescription(roadmap.description)) {
    return 'Roadmap description must be a string.';
  }

  if (roadmap.schemaVersion !== 1) {
    return 'Unsupported roadmap schema version.';
  }

  if (!Array.isArray(roadmap.subjects) || roadmap.subjects.length === 0) {
    return 'Roadmap must contain at least one subject.';
  }

  const counter = { total: 0 };

  for (const subject of roadmap.subjects) {
    if (
      typeof subject !== 'object' ||
      subject === null ||
      Array.isArray(subject)
    ) {
      return 'Every subject must be a valid object.';
    }

    if (!isNonEmptyString(subject.name)) {
      return 'Every subject must have a valid name.';
    }

    if (!isValidOptionalDescription(subject.description)) {
      return `Description of subject "${subject.name}" must be a string.`;
    }

    if (!Array.isArray(subject.topics) || subject.topics.length === 0) {
      return `Subject "${subject.name}" must contain at least one topic.`;
    }

    const error = validateTopics(subject.topics, subject.name, 1, counter);

    if (error) {
      return error;
    }
  }

  return null;
}

function validateTopics(topics, parentName, depth = 1, counter = { total: 0 }) {
  for (const topic of topics) {
    if (depth > MAX_TOPIC_DEPTH) {
      return `Topic nesting cannot exceed ${MAX_TOPIC_DEPTH} levels.`;
    }

    counter.total += 1;

    if (counter.total > MAX_TOTAL_TOPICS) {
      return `A roadmap cannot contain more than ${MAX_TOTAL_TOPICS} topics.`;
    }

    if (typeof topic !== 'object' || topic === null || Array.isArray(topic)) {
      return `A topic inside "${parentName}" must be a valid object.`;
    }

    if (!isNonEmptyString(topic.name)) {
      return `Every topic inside "${parentName}" must have a valid name.`;
    }

    if (!isValidOptionalDescription(topic.description)) {
      return `Description of topic "${topic.name}" must be a string.`;
    }

    if (!Array.isArray(topic.topics)) {
      return `The topics field inside "${topic.name}" must be an array.`;
    }

    if (topic.topics.length > 0) {
      const error = validateTopics(
        topic.topics,
        topic.name,
        depth + 1,
        counter
      );

      if (error) {
        return error;
      }
    }
  }

  return null;
}
