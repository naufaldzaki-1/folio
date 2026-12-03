-- Enable Row Level Security on tables exposed in public schema without RLS.
-- FOLIO accesses PostgreSQL strictly server-side via Prisma, so leaving no
-- permissive anon/authenticated policies blocks direct PostgREST Data API access.
ALTER TABLE "public"."email_otps" ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF to_regclass('public._prisma_migrations') IS NOT NULL THEN
    ALTER TABLE "public"."_prisma_migrations" ENABLE ROW LEVEL SECURITY;
  END IF;

  IF to_regprocedure('public.set_updated_at()') IS NOT NULL THEN
    ALTER FUNCTION "public"."set_updated_at"() SET search_path = '';
  END IF;
END $$;
