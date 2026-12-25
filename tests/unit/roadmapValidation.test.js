import { describe, expect, it } from 'vitest';
import {
  parseRoadmapJson,
  validateRoadmapStructure,
} from '../../src/utils/roadmapValidation';

const validRoadmap = {
  schemaVersion: 1,
  title: 'Full Stack Development',
  description: 'Complete roadmap',
  subjects: [
    {
      name: 'JavaScript',
      description: '',
      topics: [
        {
          name: 'Variables',
          description: '',
          topics: [
            {
              name: 'let and const',
              description: '',
              topics: [],
            },
          ],
        },
      ],
    },
  ],
};

function createNestedTopics(depth) {
  let topics = [{ name: `Topic ${depth}`, topics: [] }];

  for (let level = depth - 1; level >= 1; level--) {
    topics = [{ name: `Topic ${level}`, topics }];
  }

  return topics;
}

function createRoadmapWithTopics(count) {
  return {
    ...validRoadmap,
    subjects: [
      {
        name: 'JavaScript',
        topics: Array.from({ length: count }, (_, index) => ({
          name: `Topic ${index + 1}`,
          topics: [],
        })),
      },
    ],
  };
}

describe('roadmap validation utilities', () => {
  describe('parseRoadmapJson', () => {
    it('parses valid JSON', () => {
      const result = parseRoadmapJson(JSON.stringify(validRoadmap));

      expect(result.data).toEqual(validRoadmap);
      expect(result.error).toBeNull();
    });

    it('rejects empty input', () => {
      const result = parseRoadmapJson('   ');

      expect(result.data).toBeNull();
      expect(result.error).toBe('Please enter your roadmap JSON.');
    });

    it('rejects invalid JSON syntax', () => {
      const result = parseRoadmapJson('{ invalid json }');

      expect(result.data).toBeNull();
      expect(result.error).toBe(
        'Invalid JSON syntax. Please check your input.'
      );
    });

    it('rejects JSON that is not an object', () => {
      const result = parseRoadmapJson(JSON.stringify([1, 2, 3]));

      expect(result.data).toBeNull();
      expect(result.error).toBe('Roadmap must be a valid JSON object.');
    });

    it('rejects non-string input', () => {
      const result = parseRoadmapJson(123);

      expect(result.data).toBeNull();
      expect(result.error).toBe('Please enter your roadmap JSON.');
    });

    it('rejects JSON larger than 1 MB', () => {
      const oversizedJson = ' '.repeat(1024 * 1024 + 1);

      const result = parseRoadmapJson(oversizedJson);

      expect(result.data).toBeNull();
      expect(result.error).toBe('Roadmap JSON cannot exceed 1 MB.');
    });

    it('accepts JSON within the 1 MB size limit', () => {
      const roadmap = JSON.stringify(validRoadmap);

      const result = parseRoadmapJson(roadmap);

      expect(result.error).toBeNull();
      expect(result.data).toEqual(validRoadmap);
    });
  });

  describe('validateRoadmapStructure', () => {
    it('accepts a valid nested roadmap', () => {
      expect(validateRoadmapStructure(validRoadmap)).toBeNull();
    });

    it('rejects a missing title', () => {
      const roadmap = {
        ...validRoadmap,
        title: '   ',
      };

      expect(validateRoadmapStructure(roadmap)).toBe(
        'Roadmap title is required.'
      );
    });

    it('rejects an unsupported schema version', () => {
      const roadmap = {
        ...validRoadmap,
        schemaVersion: 2,
      };

      expect(validateRoadmapStructure(roadmap)).toBe(
        'Unsupported roadmap schema version.'
      );
    });

    it('requires at least one subject', () => {
      const roadmap = {
        ...validRoadmap,
        subjects: [],
      };

      expect(validateRoadmapStructure(roadmap)).toBe(
        'Roadmap must contain at least one subject.'
      );
    });

    it('requires at least one topic per subject', () => {
      const roadmap = {
        ...validRoadmap,
        subjects: [
          {
            name: 'JavaScript',
            topics: [],
          },
        ],
      };

      expect(validateRoadmapStructure(roadmap)).toBe(
        'Subject "JavaScript" must contain at least one topic.'
      );
    });

    it('rejects a topic without a valid name', () => {
      const roadmap = {
        ...validRoadmap,
        subjects: [
          {
            name: 'JavaScript',
            topics: [
              {
                name: '   ',
                topics: [],
              },
            ],
          },
        ],
      };

      expect(validateRoadmapStructure(roadmap)).toBe(
        'Every topic inside "JavaScript" must have a valid name.'
      );
    });

    it('rejects an invalid nested topics field', () => {
      const roadmap = {
        ...validRoadmap,
        subjects: [
          {
            name: 'JavaScript',
            topics: [
              {
                name: 'Variables',
                topics: [
                  {
                    name: 'let and const',
                    topics: null,
                  },
                ],
              },
            ],
          },
        ],
      };

      expect(validateRoadmapStructure(roadmap)).toBe(
        'The topics field inside "let and const" must be an array.'
      );
    });

    it('accepts a leaf topic with an empty topics array', () => {
      const roadmap = {
        ...validRoadmap,
        subjects: [
          {
            name: 'JavaScript',
            topics: [
              {
                name: 'Variables',
                topics: [],
              },
            ],
          },
        ],
      };

      expect(validateRoadmapStructure(roadmap)).toBeNull();
    });

    it('accepts topics nested up to 20 levels', () => {
      const roadmap = {
        ...validRoadmap,
        subjects: [
          {
            name: 'JavaScript',
            topics: createNestedTopics(20),
          },
        ],
      };

      expect(validateRoadmapStructure(roadmap)).toBeNull();
    });

    it('rejects topics nested beyond 20 levels', () => {
      const roadmap = {
        ...validRoadmap,
        subjects: [
          {
            name: 'JavaScript',
            topics: createNestedTopics(21),
          },
        ],
      };

      expect(validateRoadmapStructure(roadmap)).toBe(
        'Topic nesting cannot exceed 20 levels.'
      );
    });

    it('accepts a roadmap containing exactly 2000 topics', () => {
      const roadmap = createRoadmapWithTopics(2000);

      expect(validateRoadmapStructure(roadmap)).toBeNull();
    });

    it('rejects a roadmap containing more than 2000 topics', () => {
      const roadmap = createRoadmapWithTopics(2001);

      expect(validateRoadmapStructure(roadmap)).toBe(
        'A roadmap cannot contain more than 2000 topics.'
      );
    });

    it('accepts a roadmap without a description', () => {
      const roadmap = { ...validRoadmap };
      delete roadmap.description;

      expect(validateRoadmapStructure(roadmap)).toBeNull();
    });

    it('accepts an empty roadmap description', () => {
      const roadmap = {
        ...validRoadmap,
        description: '',
      };

      expect(validateRoadmapStructure(roadmap)).toBeNull();
    });

    it('rejects a non-string roadmap description', () => {
      const roadmap = {
        ...validRoadmap,
        description: 123,
      };

      expect(validateRoadmapStructure(roadmap)).toBe(
        'Roadmap description must be a string.'
      );
    });

    it('rejects a non-string subject description', () => {
      const roadmap = {
        ...validRoadmap,
        subjects: [
          {
            ...validRoadmap.subjects[0],
            description: null,
          },
        ],
      };

      expect(validateRoadmapStructure(roadmap)).toBe(
        'Description of subject "JavaScript" must be a string.'
      );
    });

    it('rejects a non-string topic description', () => {
      const roadmap = {
        ...validRoadmap,
        subjects: [
          {
            ...validRoadmap.subjects[0],
            topics: [
              {
                ...validRoadmap.subjects[0].topics[0],
                description: 123,
              },
            ],
          },
        ],
      };

      expect(validateRoadmapStructure(roadmap)).toBe(
        'Description of topic "Variables" must be a string.'
      );
    });
  });
});
