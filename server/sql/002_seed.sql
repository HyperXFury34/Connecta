-- server/sql/002_seed.sql
-- Sample user: 9of8 / allen@connectapro.biz / Pass123
-- password hash will be injected by seed script (see server/seed.ts)
-- This file assumes user may already exist; upsert-like behavior via DO blocks.

DO $$
DECLARE uid UUID;
BEGIN
  SELECT id INTO uid FROM users WHERE email='allen@connectapro.biz';
  IF uid IS NULL THEN
    INSERT INTO users(id, email, password_hash, display_name)
    VALUES (gen_random_uuid(), 'allen@connectapro.biz', 'PLACEHOLDER_HASH', '9of8')
    RETURNING id INTO uid;
  END IF;

  INSERT INTO user_settings(user_id, ui_role, enabled_roles)
  VALUES (uid, 'DEFAULT', 'REALTOR,GENERAL_CONTRACTOR')
  ON CONFLICT (user_id) DO NOTHING;

  -- Tags
  INSERT INTO tags(owner_id, name, meaning)
  VALUES
    (uid, 'roofing', 'Roofing project'),
    (uid, 'kitchen', 'Kitchen remodel'),
    (uid, 'cabinetry', 'Cabinet-related'),
    (uid, 'hot', 'High priority lead')
  ON CONFLICT DO NOTHING;

  -- Realtor contacts
  INSERT INTO contacts(owner_id, name, email, phone, preferred_comm, contact_type,
    price_range, location, beds_baths, style, timeline, channel, captured_at,
    role_hint, preapproval, urgency_notes, listings_viewed, last_contact, response_rate,
    funnel_stage, lead_date, project_name, project_site)
  VALUES
    (uid,'Casey','casey@example.com','(919) 555-2201','email','REALTOR',
     '$350-450k','27603','3/2','Single-family','0–3 months','Referral','2026-08-25',
     'Buyer','Pre-approved','Wants quick close','2213 Maple, 55 Pine','2026-09-16','Opened 60%',
     'Conversation','2026-09-15',NULL,NULL),
    (uid,'Smith','smith@example.com','(919) 555-4410','text','REALTOR',
     '$500-650k','27607','4/3','Single-family','3–6 months','Google Ads','2026-09-01',
     'Seller','N/A','Needs CMA first','902 Birch','2026-09-17','—',
     'Appointments','2026-09-16',NULL,NULL);

  -- GC contacts (projects)
  INSERT INTO contacts(owner_id, name, email, phone, preferred_comm, contact_type,
    price_range, location, beds_baths, style, timeline, channel, captured_at,
    role_hint, urgency_notes, last_contact, funnel_stage, lead_date,
    project_name, project_site)
  VALUES
    (uid,'Taylor','taylor@example.com','(919) 555-8811','email','GENERAL_CONTRACTOR',
     'Budget: $18,500','902 Westbrook Dr','Trade: Roofing','Shingle (Architectural)','0–3 months','Referral','2026-08-25',
     'Owner','Shingles lead time 7 days','2026-09-16','Project','2026-09-14','Westbrook Roof','902 Westbrook Dr'),
    (uid,'Alvarez','alvarez@example.com','(919) 555-7720','text','GENERAL_CONTRACTOR',
     'Budget: $42,000','442 Oakridge Way','Trade: Carpentry/MEP','Kitchen Remodel','0–3 months','Google Ads','2026-09-02',
     'Owner','Rough inspection 9/22','2026-09-17','Inspection','2026-09-12','Oakridge Kitchen','442 Oakridge Way'),
    (uid,'Nguyen','nguyen@example.com','(919) 555-3300','email','GENERAL_CONTRACTOR',
     'Budget: $98,000','2213 Maple Dr','Trade: Framing','ADU Build','3–6 months','Referral','2026-09-05',
     'Owner','Framing start 9/25','2026-09-17','Scheduling','2026-09-10','Maple ADU','2213 Maple Dr');

  -- Calendar samples
  INSERT INTO calendar_events(owner_id, date, title)
  VALUES
    (uid, '2026-09-18', 'Concrete pour — Ridgeview'),
    (uid, '2026-09-19', 'Framing walkthrough — Oakridge'),
    (uid, '2026-09-20', 'RFI #14 response due'),
    (uid, '2026-09-22', 'Roof delivery — Westbrook'),
    (uid, '2026-09-24', 'Safety inspection — Site A'),
    (uid, '2026-09-27', 'Owner meeting — Maple ADU');

  -- Posted jobs (GC-only menu)
  INSERT INTO posted_jobs(owner_id, title, address, job_type, due_date)
  VALUES
    (uid, 'Window Replacement — Cedar Ct', '33 Cedar Ct', 'Windows', '2026-10-05');

END $$;
