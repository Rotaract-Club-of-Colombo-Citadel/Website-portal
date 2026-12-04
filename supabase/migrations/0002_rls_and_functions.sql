-- ============================================================================
-- Rotaract Club of Colombo Citadel — RLS Policies & Transactional Procedures
-- ============================================================================

ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE members ENABLE ROW LEVEL SECURITY;
ALTER TABLE board_terms ENABLE ROW LEVEL SECURITY;
ALTER TABLE prospective_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE rsvps ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE citations ENABLE ROW LEVEL SECURITY;
ALTER TABLE citation_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE citation_evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE partner_inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

-- Helper: Current authenticated member row
CREATE OR REPLACE FUNCTION current_member()
RETURNS members
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT * FROM members WHERE auth_user_id = auth.uid() AND status = 'ACTIVE' LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION has_any_role(allowed member_role[])
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1 FROM members
    WHERE auth_user_id = auth.uid()
      AND status = 'ACTIVE'
      AND role = ANY(allowed)
  );
$$;

-- Executive core roles
CREATE OR REPLACE FUNCTION is_exec_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT has_any_role(ARRAY['SUPER_ADMIN','PRESIDENT','VP','SECRETARY']::member_role[]);
$$;

-- Retention policy authority: strictly President, Secretary, and Membership Director
CREATE OR REPLACE FUNCTION can_manage_retention()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT has_any_role(ARRAY['SUPER_ADMIN','PRESIDENT','SECRETARY','MEMBERSHIP_DIRECTOR']::member_role[]);
$$;

-- RLS Policies
CREATE POLICY "Public read site_settings" ON site_settings FOR SELECT USING (TRUE);
CREATE POLICY "Exec update site_settings" ON site_settings FOR UPDATE USING (can_manage_retention());

CREATE POLICY "Public read board_terms" ON board_terms FOR SELECT USING (TRUE);
CREATE POLICY "Exec write board_terms" ON board_terms FOR ALL USING (is_exec_admin());

CREATE POLICY "Authenticated members read directory" ON members
  FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Exec manage members" ON members
  FOR ALL USING (is_exec_admin() OR has_any_role(ARRAY['MEMBERSHIP_DIRECTOR']::member_role[]));

CREATE POLICY "Public submit prospective application" ON prospective_applications
  FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "CRM roles read & update prospectives" ON prospective_applications
  FOR ALL USING (is_exec_admin() OR has_any_role(ARRAY['MEMBERSHIP_DIRECTOR']::member_role[]));

CREATE POLICY "Admins read full events" ON events
  FOR SELECT USING (has_any_role(ARRAY['SUPER_ADMIN','PRESIDENT','VP','SECRETARY','DIRECTOR','SAA','MEMBERSHIP_DIRECTOR']::member_role[]));
CREATE POLICY "Exec or matching Avenue Director write events" ON events
  FOR ALL USING (
    is_exec_admin() OR (
      has_any_role(ARRAY['DIRECTOR']::member_role[])
      AND avenue = (SELECT avenue FROM current_member())
    )
  );

CREATE POLICY "Scanner and Exec manage attendance" ON event_attendance
  FOR ALL USING (
    has_any_role(ARRAY['SUPER_ADMIN','PRESIDENT','VP','SECRETARY','SAA','DIRECTOR','MEMBERSHIP_DIRECTOR']::member_role[])
  );
CREATE POLICY "Members read own attendance" ON event_attendance
  FOR SELECT USING (member_id = (SELECT id FROM current_member()));

CREATE POLICY "Board read citations" ON citations
  FOR SELECT USING (has_any_role(ARRAY['SUPER_ADMIN','PRESIDENT','VP','SECRETARY','DIRECTOR','MEMBERSHIP_DIRECTOR','TREASURER']::member_role[]));
CREATE POLICY "Directors update assigned avenue citations" ON citations
  FOR UPDATE USING (
    is_exec_admin() OR (
      has_any_role(ARRAY['DIRECTOR']::member_role[])
      AND (owner_avenue = (SELECT avenue FROM current_member()) OR assigned_director_id = (SELECT id FROM current_member()))
    )
  );

-- Transactional One-Click Induction Function
CREATE OR REPLACE FUNCTION induct_prospective_applicant(
  p_application_id UUID,
  p_actor_member_id UUID,
  p_ri_id VARCHAR DEFAULT NULL
)
RETURNS members
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_app prospective_applications;
  v_new_member members;
  v_primary_avenue club_avenue;
BEGIN
  SELECT * INTO v_app FROM prospective_applications WHERE id = p_application_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Application not found';
  END IF;
  IF v_app.stage = 'APPROVED' AND v_app.inducted_member_id IS NOT NULL THEN
    SELECT * INTO v_new_member FROM members WHERE id = v_app.inducted_member_id;
    RETURN v_new_member;
  END IF;

  v_primary_avenue := COALESCE(v_app.preferred_avenues[1], 'Club Service'::club_avenue);

  INSERT INTO members (ri_id, full_name, email, phone, role, avenue, status, joined_at)
  VALUES (
    p_ri_id,
    v_app.full_name,
    LOWER(TRIM(v_app.email)),
    v_app.phone,
    'MEMBER',
    v_primary_avenue,
    'ACTIVE',
    CURRENT_DATE
  )
  ON CONFLICT (email) DO UPDATE
    SET status = 'ACTIVE',
        avenue = COALESCE(members.avenue, EXCLUDED.avenue)
  RETURNING * INTO v_new_member;

  -- Migrate prior prospective attendance rows to the newly created member_id
  UPDATE event_attendance
  SET member_id = v_new_member.id
  WHERE prospective_id = v_app.id
    AND member_id IS NULL;

  UPDATE prospective_applications
  SET stage = 'APPROVED',
      inducted_member_id = v_new_member.id,
      updated_at = NOW()
  WHERE id = v_app.id;

  INSERT INTO audit_log (actor_member_id, action, entity_type, entity_id, metadata)
  VALUES (
    p_actor_member_id,
    'INDUCT_PROSPECTIVE',
    'prospective_applications',
    v_app.id::text,
    jsonb_build_object('new_member_id', v_new_member.id, 'email', v_new_member.email)
  );

  RETURN v_new_member;
END;
$$;
