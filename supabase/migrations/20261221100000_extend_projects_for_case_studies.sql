ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS slug text,
  ADD COLUMN IF NOT EXISTS summary text,
  ADD COLUMN IF NOT EXISTS year smallint,
  ADD COLUMN IF NOT EXISTS intro jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS services jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS cover jsonb,
  ADD COLUMN IF NOT EXISTS blocks jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS closing_statement text,
  ADD COLUMN IF NOT EXISTS portrait_tint text;

WITH slug_bases AS (
  SELECT
    id,
    COALESCE(
      NULLIF(
        TRIM(BOTH '-' FROM REGEXP_REPLACE(LOWER(COALESCE(title, '')), '[^a-z0-9]+', '-', 'g')),
        ''
      ),
      'project-' || id::text
    ) AS base_slug
  FROM public.projects
  WHERE slug IS NULL OR BTRIM(slug) = ''
),
ranked_slugs AS (
  SELECT
    id,
    base_slug,
    ROW_NUMBER() OVER (PARTITION BY base_slug ORDER BY id) AS duplicate_number
  FROM slug_bases
)
UPDATE public.projects AS project
SET slug = CASE
  WHEN ranked_slugs.duplicate_number = 1 THEN ranked_slugs.base_slug
  ELSE ranked_slugs.base_slug || '-' || project.id::text
END
FROM ranked_slugs
WHERE project.id = ranked_slugs.id;

UPDATE public.projects
SET cover = JSONB_BUILD_OBJECT(
  'src', image,
  'alt', 'Website preview for ' || title
)
WHERE cover IS NULL AND NULLIF(BTRIM(image), '') IS NOT NULL;

UPDATE public.projects AS project
SET
  summary = content.summary,
  intro = content.intro::jsonb,
  services = content.services::jsonb,
  cover = content.cover::jsonb,
  blocks = content.blocks::jsonb,
  closing_statement = content.closing_statement,
  portrait_tint = content.portrait_tint
FROM (
  VALUES
    (
      'luxury-by-tina',
      'An e-commerce platform built for Luxury By Tina.',
      '["A fully responsive e-commerce platform built with modern web technologies.","TODO: Add a second verified introduction paragraph."]',
      '["TODO: Confirm the services delivered."]',
      '{"src":"/projects/tina.webp","alt":"Website preview for Luxury By Tina"}',
      '[{"type":"text","heading":"Project scope","paragraph":"The scope included product discovery, a shopping cart, payment processing, order management, and inventory tools."},{"type":"portrait","src":null,"alt":"TODO: Supply a portrait project image for Luxury By Tina."}]',
      'TODO: Add a verified closing statement.',
      '#f3ece7'
    ),
    (
      'evolve-sphere-consulting',
      'TODO: Confirm this project''s one-line summary.',
      '["TODO: Verify the project description before publishing it.","TODO: Add a second verified introduction paragraph."]',
      '["TODO: Confirm the services delivered."]',
      '{"src":"/projects/evolve.webp","alt":"Website preview for Evolve Sphere Consulting"}',
      '[{"type":"text","heading":"Project scope","paragraph":"TODO: Verify and describe the delivered project scope."},{"type":"portrait","src":null,"alt":"TODO: Supply a portrait project image for Evolve Sphere Consulting."}]',
      'TODO: Add a verified closing statement.',
      '#eaf0ef'
    ),
    (
      'the-otherguyske-organization',
      'A charity organization supporting youth.',
      '["A charity organization supporting youth.","TODO: Add a second verified introduction paragraph."]',
      '["TODO: Confirm the services delivered."]',
      '{"src":"/projects/tog.webp","alt":"Website preview for The OtherguysKE Organization"}',
      '[{"type":"text","heading":"Project scope","paragraph":"The project scope included responsive design, donation integration, and online shopping."},{"type":"portrait","src":null,"alt":"TODO: Supply a portrait project image for The OtherguysKE Organization."}]',
      'TODO: Add a verified closing statement.',
      '#f1eee5'
    ),
    (
      'mad-graphix',
      'A Nairobi design company focused on quality merchandise.',
      '["A design company based in Nairobi, focused on quality merchandise.","TODO: Add a second verified introduction paragraph."]',
      '["TODO: Confirm the services delivered."]',
      '{"src":"/projects/madg.webp","alt":"Website preview for Mad Graphix"}',
      '[{"type":"text","heading":"Project scope","paragraph":"The site includes responsive layouts and a content management system."},{"type":"portrait","src":null,"alt":"TODO: Supply a portrait project image for Mad Graphix."}]',
      'TODO: Add a verified closing statement.',
      '#f2e9e9'
    ),
    (
      'nesh-collections',
      'An e-commerce store for fashion products.',
      '["An e-commerce store selling fashion materials.","TODO: Add a second verified introduction paragraph."]',
      '["TODO: Confirm the services delivered."]',
      '{"src":"/projects/nesh.webp","alt":"Website preview for Nesh Collections"}',
      '[{"type":"text","heading":"Project scope","paragraph":"The project includes responsive design and online shopping."},{"type":"portrait","src":null,"alt":"TODO: Supply a portrait project image for Nesh Collections."}]',
      'TODO: Add a verified closing statement.',
      '#e9eee8'
    ),
    (
      'teeside-management',
      'A Nairobi-based property management company.',
      '["A Nairobi-based property management company.","TODO: Add a second verified introduction paragraph."]',
      '["TODO: Confirm the services delivered."]',
      '{"src":null,"alt":"TODO: Supply a cover image for Teeside management."}',
      '[{"type":"text","heading":"Project scope","paragraph":"The project scope includes a dashboard and analytics."},{"type":"portrait","src":null,"alt":"TODO: Supply a portrait project image for Teeside management."}]',
      'TODO: Add a verified closing statement.',
      '#eeeae3'
    )
) AS content(
  slug,
  summary,
  intro,
  services,
  cover,
  blocks,
  closing_statement,
  portrait_tint
)
WHERE project.slug = content.slug;

CREATE UNIQUE INDEX IF NOT EXISTS projects_slug_unique
  ON public.projects (slug)
  WHERE slug IS NOT NULL;
