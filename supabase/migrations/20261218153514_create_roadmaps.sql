
-- 1. Create roadmaps table
CREATE TABLE public.roadmaps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL
    CHECK (char_length(btrim(title)) BETWEEN 1 AND 200),
  description TEXT NOT NULL DEFAULT '',
  schema_version INTEGER NOT NULL DEFAULT 1
    CHECK (schema_version > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_roadmaps_user_created
  ON public.roadmaps (user_id, created_at DESC);


-- 2. Create subjects table
CREATE TABLE public.subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  roadmap_id UUID NOT NULL
    REFERENCES public.roadmaps(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (btrim(name) <> ''),
  description TEXT NOT NULL DEFAULT '',
  position INTEGER NOT NULL DEFAULT 0 CHECK (position >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_subjects_roadmap_position
  ON public.subjects (roadmap_id, position);


-- 3. Create topics table
CREATE TABLE public.topics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id UUID NOT NULL
    REFERENCES public.subjects(id) ON DELETE CASCADE,
  parent_topic_id UUID,
  name TEXT NOT NULL CHECK (btrim(name) <> ''),
  description TEXT NOT NULL DEFAULT '',
  position INTEGER NOT NULL DEFAULT 0 CHECK (position >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  -- Required for the composite self-reference below
  CONSTRAINT topics_id_subject_unique
    UNIQUE (id, subject_id),

  -- A parent topic must belong to the same subject
  CONSTRAINT topics_parent_same_subject
    FOREIGN KEY (parent_topic_id, subject_id)
    REFERENCES public.topics (id, subject_id)
    ON DELETE CASCADE
);

CREATE INDEX idx_topics_subject_parent_position
  ON public.topics (subject_id, parent_topic_id, position);

CREATE INDEX idx_topics_parent
  ON public.topics (parent_topic_id);


-- 4. Automatic updated_at maintenance
CREATE TRIGGER on_roadmaps_updated
  BEFORE UPDATE ON public.roadmaps
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER on_subjects_updated
  BEFORE UPDATE ON public.subjects
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER on_topics_updated
  BEFORE UPDATE ON public.topics
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();


-- 5. Enable Row Level Security
ALTER TABLE public.roadmaps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.topics ENABLE ROW LEVEL SECURITY;


-- 6. Roadmap ownership policies
CREATE POLICY "Users can view their own roadmaps"
  ON public.roadmaps
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own roadmaps"
  ON public.roadmaps
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own roadmaps"
  ON public.roadmaps
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own roadmaps"
  ON public.roadmaps
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);


-- 7. Subject ownership policies
CREATE POLICY "Users can view subjects in their roadmaps"
  ON public.subjects
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.roadmaps r
      WHERE r.id = roadmap_id
        AND r.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create subjects in their roadmaps"
  ON public.subjects
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.roadmaps r
      WHERE r.id = roadmap_id
        AND r.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update subjects in their roadmaps"
  ON public.subjects
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.roadmaps r
      WHERE r.id = roadmap_id
        AND r.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.roadmaps r
      WHERE r.id = roadmap_id
        AND r.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete subjects in their roadmaps"
  ON public.subjects
  FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.roadmaps r
      WHERE r.id = roadmap_id
        AND r.user_id = auth.uid()
    )
  );


-- 8. Topic ownership policies
CREATE POLICY "Users can view topics in their roadmaps"
  ON public.topics
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.subjects s
      JOIN public.roadmaps r ON r.id = s.roadmap_id
      WHERE s.id = subject_id
        AND r.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create topics in their roadmaps"
  ON public.topics
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.subjects s
      JOIN public.roadmaps r ON r.id = s.roadmap_id
      WHERE s.id = subject_id
        AND r.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update topics in their roadmaps"
  ON public.topics
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.subjects s
      JOIN public.roadmaps r ON r.id = s.roadmap_id
      WHERE s.id = subject_id
        AND r.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.subjects s
      JOIN public.roadmaps r ON r.id = s.roadmap_id
      WHERE s.id = subject_id
        AND r.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete topics in their roadmaps"
  ON public.topics
  FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.subjects s
      JOIN public.roadmaps r ON r.id = s.roadmap_id
      WHERE s.id = subject_id
        AND r.user_id = auth.uid()
    )
  );


-- 9. Restrict table privileges
REVOKE ALL ON public.roadmaps, public.subjects, public.topics
  FROM anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
  ON public.roadmaps, public.subjects, public.topics
  TO authenticated;
