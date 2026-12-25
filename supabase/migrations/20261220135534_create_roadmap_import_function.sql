
-- =====================================================
-- 1. Private schema for internal helper functions
-- =====================================================

CREATE SCHEMA IF NOT EXISTS private;

REVOKE ALL ON SCHEMA private FROM PUBLIC, anon;
GRANT USAGE ON SCHEMA private TO authenticated;


-- =====================================================
-- 2. Recursive topic insertion helper
-- =====================================================

CREATE OR REPLACE FUNCTION private.insert_roadmap_topics(
  p_subject_id UUID,
  p_topics JSONB,
  p_parent_topic_id UUID,
  p_depth INTEGER,
  p_total_topics INTEGER
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_item RECORD;
  v_topic JSONB;
  v_topic_id UUID;
  v_total INTEGER := p_total_topics;
BEGIN
  IF jsonb_typeof(p_topics) IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'Topics must be an array.';
  END IF;

  FOR v_item IN
    SELECT value, ordinality
    FROM jsonb_array_elements(p_topics)
      WITH ORDINALITY AS items(value, ordinality)
  LOOP
    v_topic := v_item.value;

    IF p_depth > 20 THEN
      RAISE EXCEPTION 'Topic nesting cannot exceed 20 levels.';
    END IF;

    v_total := v_total + 1;

    IF v_total > 2000 THEN
      RAISE EXCEPTION 'A roadmap cannot contain more than 2000 topics.';
    END IF;

    IF jsonb_typeof(v_topic) IS DISTINCT FROM 'object' THEN
      RAISE EXCEPTION 'Every topic must be a valid object.';
    END IF;

    IF jsonb_typeof(v_topic->'name') IS DISTINCT FROM 'string'
       OR char_length(btrim(v_topic->>'name')) = 0 THEN
      RAISE EXCEPTION 'Every topic must have a valid name.';
    END IF;

    IF v_topic ? 'description'
       AND jsonb_typeof(v_topic->'description') IS DISTINCT FROM 'string' THEN
      RAISE EXCEPTION 'Topic description must be a string.';
    END IF;

    IF jsonb_typeof(v_topic->'topics') IS DISTINCT FROM 'array' THEN
      RAISE EXCEPTION 'Every topic must contain a topics array.';
    END IF;

    INSERT INTO public.topics (
      subject_id,
      parent_topic_id,
      name,
      description,
      position
    )
    VALUES (
      p_subject_id,
      p_parent_topic_id,
      v_topic->>'name',
      COALESCE(v_topic->>'description', ''),
      (v_item.ordinality - 1)::INTEGER
    )
    RETURNING id INTO v_topic_id;

    v_total := private.insert_roadmap_topics(
      p_subject_id,
      v_topic->'topics',
      v_topic_id,
      p_depth + 1,
      v_total
    );
  END LOOP;

  RETURN v_total;
END;
$$;


-- =====================================================
-- 3. Main roadmap import function
-- =====================================================

CREATE OR REPLACE FUNCTION public.import_roadmap(
  p_roadmap JSONB
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_user_id UUID;
  v_roadmap_id UUID;
  v_subject_id UUID;
  v_subject RECORD;
  v_subject_data JSONB;
  v_total_topics INTEGER := 0;
BEGIN
  -- Require an authenticated user
  v_user_id := auth.uid();

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required.';
  END IF;

  -- Validate top-level JSON
  IF jsonb_typeof(p_roadmap) IS DISTINCT FROM 'object' THEN
    RAISE EXCEPTION 'Roadmap must be a JSON object.';
  END IF;

  -- Protect against oversized payloads
  IF octet_length(p_roadmap::TEXT) > 1048576 THEN
    RAISE EXCEPTION 'Roadmap JSON cannot exceed 1 MB.';
  END IF;

  -- Validate title
  IF jsonb_typeof(p_roadmap->'title') IS DISTINCT FROM 'string'
     OR char_length(btrim(p_roadmap->>'title')) NOT BETWEEN 1 AND 200 THEN
    RAISE EXCEPTION 'Roadmap title must contain between 1 and 200 characters.';
  END IF;

  -- Validate optional description
  IF p_roadmap ? 'description'
     AND jsonb_typeof(p_roadmap->'description') IS DISTINCT FROM 'string' THEN
    RAISE EXCEPTION 'Roadmap description must be a string.';
  END IF;

  -- Validate schema version
  IF jsonb_typeof(p_roadmap->'schemaVersion') IS DISTINCT FROM 'number' THEN
    RAISE EXCEPTION 'Invalid roadmap schema version.';
  END IF;

  IF (p_roadmap->>'schemaVersion')::NUMERIC <> 1 THEN
    RAISE EXCEPTION 'Unsupported roadmap schema version.';
  END IF;

  -- Validate subjects
  IF jsonb_typeof(p_roadmap->'subjects') IS DISTINCT FROM 'array'
     OR jsonb_array_length(p_roadmap->'subjects') = 0 THEN
    RAISE EXCEPTION 'Roadmap must contain at least one subject.';
  END IF;

  -- Create roadmap
  INSERT INTO public.roadmaps (
    user_id,
    title,
    description,
    schema_version
  )
  VALUES (
    v_user_id,
    p_roadmap->>'title',
    COALESCE(p_roadmap->>'description', ''),
    1
  )
  RETURNING id INTO v_roadmap_id;

  -- Insert subjects and their topic trees
  FOR v_subject IN
    SELECT value, ordinality
    FROM jsonb_array_elements(p_roadmap->'subjects')
      WITH ORDINALITY AS items(value, ordinality)
  LOOP
    v_subject_data := v_subject.value;

    IF jsonb_typeof(v_subject_data) IS DISTINCT FROM 'object' THEN
      RAISE EXCEPTION 'Every subject must be a valid object.';
    END IF;

    IF jsonb_typeof(v_subject_data->'name') IS DISTINCT FROM 'string'
       OR char_length(btrim(v_subject_data->>'name')) = 0 THEN
      RAISE EXCEPTION 'Every subject must have a valid name.';
    END IF;

    IF v_subject_data ? 'description'
       AND jsonb_typeof(v_subject_data->'description') IS DISTINCT FROM 'string' THEN
      RAISE EXCEPTION 'Subject description must be a string.';
    END IF;

    IF jsonb_typeof(v_subject_data->'topics') IS DISTINCT FROM 'array'
       OR jsonb_array_length(v_subject_data->'topics') = 0 THEN
      RAISE EXCEPTION 'Every subject must contain at least one topic.';
    END IF;

    INSERT INTO public.subjects (
      roadmap_id,
      name,
      description,
      position
    )
    VALUES (
      v_roadmap_id,
      v_subject_data->>'name',
      COALESCE(v_subject_data->>'description', ''),
      (v_subject.ordinality - 1)::INTEGER
    )
    RETURNING id INTO v_subject_id;

    v_total_topics := private.insert_roadmap_topics(
      v_subject_id,
      v_subject_data->'topics',
      NULL,
      1,
      v_total_topics
    );
  END LOOP;

  RETURN v_roadmap_id;
END;
$$;


-- =====================================================
-- 4. Restrict function execution permissions
-- =====================================================

REVOKE ALL ON FUNCTION private.insert_roadmap_topics(
  UUID, JSONB, UUID, INTEGER, INTEGER
) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION private.insert_roadmap_topics(
  UUID, JSONB, UUID, INTEGER, INTEGER
) TO authenticated;

REVOKE ALL ON FUNCTION public.import_roadmap(JSONB)
  FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.import_roadmap(JSONB)
  TO authenticated;
