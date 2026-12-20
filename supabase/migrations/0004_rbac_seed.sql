-- ============================================================================
-- 0004_rbac_seed.sql
-- Production-Safe Reference Seed: 12 System Roles, Permissions Matrix, Positions
-- Does NOT insert fake personal member records.
-- ============================================================================

INSERT INTO public.roles (code, name_th, name_zh, name_en, description, is_system) VALUES
  ('SUPER_ADMIN', 'ผู้ดูแลระบบสูงสุด', '超級管理員', 'Super Administrator', 'Full unrestricted system access', TRUE),
  ('PRESIDENT', 'นายกสมาคม', '會長', 'President', 'Association President executive oversight', TRUE),
  ('VICE_PRESIDENT', 'อุปนายกสมาคม', '副會長', 'Vice President', 'Executive vice presidential oversight', TRUE),
  ('SECRETARY', 'เลขาธิการ', '秘書長', 'Secretary', 'Administrative, committee, and official records management', TRUE),
  ('TREASURER', 'เหรัญญิก', '財務長', 'Treasurer', 'Financial records, scholarship disbursements, and reports', TRUE),
  ('REGISTRAR', 'นายทะเบียนสมาชิก', '會員登記主任', 'Registrar', 'Membership applications, member records, and ID issuance', TRUE),
  ('GENEALOGY_OFFICER', 'เจ้าหน้าที่พงศาวดาร', '族譜專員', 'Genealogy Officer', 'Family tree records, sources, and change verification', TRUE),
  ('SCHOLARSHIP_OFFICER', 'เจ้าหน้าที่ทุนการศึกษา', '獎學金專員', 'Scholarship Officer', 'Scholarship programs and applicant review', TRUE),
  ('BRANCH_ADMIN', 'ผู้ดูแลสาขาภูมิภาค', '分會管理員', 'Branch Administrator', 'Branch-scoped management of members, events, and news', TRUE),
  ('EDITOR', 'บรรณาธิการเนื้อหา', '內容編輯', 'Content Editor', 'News, announcements, archive, and translations', TRUE),
  ('AUDITOR', 'ผู้ตรวจสอบ', '稽核員', 'Auditor', 'Read-only access to audit logs, compliance, and reports', TRUE),
  ('MEMBER', 'สมาชิกสมาคม', '會員', 'Member', 'Standard authenticated member portal access', TRUE)
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.permissions (code, module, description) VALUES
  ('dashboard:view', 'dashboard', 'View administration dashboard'),
  ('members:read', 'members', 'View member directory and profiles'),
  ('members:manage', 'members', 'Edit member profiles, status, and Member IDs'),
  ('applications:read', 'applications', 'View membership applications'),
  ('applications:review', 'applications', 'Review, request corrections, approve, or reject applications'),
  ('genealogy:read', 'genealogy', 'View restricted genealogy records'),
  ('genealogy:manage', 'genealogy', 'Create/edit ancestors, relationships, and verify changes'),
  ('branches:manage', 'branches', 'Manage regional family branches'),
  ('committee:manage', 'committee', 'Manage committee terms, positions, and rosters'),
  ('content:manage', 'content', 'Create, edit, schedule, and publish news and announcements'),
  ('events:manage', 'events', 'Manage events and event registrations'),
  ('scholarships:manage', 'scholarships', 'Manage scholarship programs and applications'),
  ('archive:read', 'archive', 'View officer-restricted historical archive items'),
  ('archive:manage', 'archive', 'Upload and manage historical digital archive items'),
  ('users:read', 'users', 'View user accounts and assigned roles'),
  ('users:manage', 'users', 'Manage user accounts and status'),
  ('roles:manage', 'roles', 'Configure RBAC roles, permissions, and branch assignments'),
  ('audit:read', 'audit', 'View immutable system audit logs and PDPA consents'),
  ('settings:manage', 'settings', 'Edit website settings, pages, and multilingual translations')
ON CONFLICT (code) DO NOTHING;

-- Map permissions to roles
WITH mapping(role_code, perm_code) AS (
  VALUES
    -- PRESIDENT & VICE_PRESIDENT
    ('PRESIDENT', 'dashboard:view'), ('PRESIDENT', 'members:read'), ('PRESIDENT', 'applications:read'),
    ('PRESIDENT', 'applications:review'), ('PRESIDENT', 'genealogy:read'), ('PRESIDENT', 'committee:manage'),
    ('PRESIDENT', 'content:manage'), ('PRESIDENT', 'events:manage'), ('PRESIDENT', 'scholarships:manage'),
    ('PRESIDENT', 'archive:read'), ('PRESIDENT', 'audit:read'), ('PRESIDENT', 'settings:manage'),
    ('VICE_PRESIDENT', 'dashboard:view'), ('VICE_PRESIDENT', 'members:read'), ('VICE_PRESIDENT', 'applications:read'),
    ('VICE_PRESIDENT', 'genealogy:read'), ('VICE_PRESIDENT', 'content:manage'), ('VICE_PRESIDENT', 'events:manage'),
    ('VICE_PRESIDENT', 'archive:read'),
    -- SECRETARY
    ('SECRETARY', 'dashboard:view'), ('SECRETARY', 'members:read'), ('SECRETARY', 'applications:read'),
    ('SECRETARY', 'committee:manage'), ('SECRETARY', 'content:manage'), ('SECRETARY', 'events:manage'),
    ('SECRETARY', 'archive:read'), ('SECRETARY', 'archive:manage'), ('SECRETARY', 'settings:manage'),
    -- TREASURER
    ('TREASURER', 'dashboard:view'), ('TREASURER', 'members:read'), ('TREASURER', 'scholarships:manage'),
    ('TREASURER', 'events:manage'), ('TREASURER', 'audit:read'),
    -- REGISTRAR
    ('REGISTRAR', 'dashboard:view'), ('REGISTRAR', 'members:read'), ('REGISTRAR', 'members:manage'),
    ('REGISTRAR', 'applications:read'), ('REGISTRAR', 'applications:review'),
    -- GENEALOGY_OFFICER
    ('GENEALOGY_OFFICER', 'dashboard:view'), ('GENEALOGY_OFFICER', 'genealogy:read'),
    ('GENEALOGY_OFFICER', 'genealogy:manage'), ('GENEALOGY_OFFICER', 'archive:read'),
    -- SCHOLARSHIP_OFFICER
    ('SCHOLARSHIP_OFFICER', 'dashboard:view'), ('SCHOLARSHIP_OFFICER', 'scholarships:manage'),
    -- BRANCH_ADMIN (Scoped via user_roles.branch_id)
    ('BRANCH_ADMIN', 'dashboard:view'), ('BRANCH_ADMIN', 'members:read'), ('BRANCH_ADMIN', 'members:manage'),
    ('BRANCH_ADMIN', 'applications:read'), ('BRANCH_ADMIN', 'applications:review'),
    ('BRANCH_ADMIN', 'branches:manage'), ('BRANCH_ADMIN', 'committee:manage'),
    ('BRANCH_ADMIN', 'content:manage'), ('BRANCH_ADMIN', 'events:manage'),
    -- EDITOR
    ('EDITOR', 'dashboard:view'), ('EDITOR', 'content:manage'), ('EDITOR', 'archive:read'),
    ('EDITOR', 'archive:manage'), ('EDITOR', 'settings:manage'),
    -- AUDITOR
    ('AUDITOR', 'dashboard:view'), ('AUDITOR', 'members:read'), ('AUDITOR', 'applications:read'),
    ('AUDITOR', 'audit:read'), ('AUDITOR', 'users:read')
)
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM mapping m
JOIN public.roles r ON r.code = m.role_code
JOIN public.permissions p ON p.code = m.perm_code
ON CONFLICT DO NOTHING;

-- Standard Committee Positions
INSERT INTO public.committee_positions (code, category, title_th, title_zh, title_en, sort_order) VALUES
  ('HONORARY_PRESIDENT', 'HONORARY_PRESIDENT', 'นายกกิตติมศักดิ์ถาวร', '永遠名譽會長', 'Permanent Honorary President', 10),
  ('SENIOR_CHAIR', 'HONORARY_PRESIDENT', 'ประธานกรรมการอาวุโส', '資深委員會主席', 'Chairman of Senior Council', 15),
  ('PRESIDENT', 'PRESIDENT', 'นายกสมาคม', '會長', 'President', 20),
  ('VICE_PRESIDENT', 'VICE_PRESIDENT', 'อุปนายกสมาคม', '副會長', 'Vice President', 30),
  ('SECRETARY', 'SECRETARY', 'เลขาธิการ', '秘書長', 'Secretary-General', 40),
  ('TREASURER', 'TREASURER', 'เหรัญญิก', '財政主任', 'Treasurer', 50),
  ('REGISTRAR', 'COMMITTEE_MEMBER', 'นายทะเบียน', '登記主任', 'Registrar', 60),
  ('EDUCATION_CHAIR', 'COMMITTEE_MEMBER', 'ประธานฝ่ายการศึกษา', '文教主任', 'Education Committee Chair', 70),
  ('COMMITTEE_MEMBER', 'COMMITTEE_MEMBER', 'กรรมการบริหาร', '理事', 'Executive Committee Member', 80),
  ('OTHER', 'OTHER', 'ที่ปรึกษา / คณะอนุกรรมการ', '顧問 / 委員', 'Advisor / Subcommittee Member', 90)
ON CONFLICT (code) DO NOTHING;

-- Headquarters Default Site Settings (Verified public identity of lim.or.th)
INSERT INTO public.site_settings (key, value_th, value_zh, value_en) VALUES
  ('association_name', 'สมาคมตระกูลลิ้มแห่งประเทศไทย', '泰國林氏宗親總會', 'The Lim Family Association of Thailand'),
  ('headquarters_address', '1100 ถนนเจริญนคร แขวงบางลำภูล่าง เขตคลองสาน กรุงเทพมหานคร 10600', '泰國曼谷空訕縣邦蘭普朗區乍能那空路1100號 (10600)', '1100 Charoen Nakhon Rd, Bang Lamphu Lang, Khlong San, Bangkok 10600, Thailand'),
  ('office_hours', 'วันจันทร์ – วันเสาร์ เวลา 09:00 – 18:00 น.', '星期一至星期六 09:00 – 18:00', 'Monday – Saturday, 09:00 – 18:00'),
  ('contact_phone', 'โปรดระบุหมายเลขโทรศัพท์ในหน้าตั้งค่าระบบ', '請於系統設定填寫聯絡電話', 'Configure official telephone in Admin Settings'),
  ('contact_email', 'info@lim.or.th', 'info@lim.or.th', 'info@lim.or.th'),
  ('president_message', 'ขอเชิญชวนลูกหลานและเครือญาติตระกูลลิ้มทั่วประเทศไทยร่วมสืบสานเจตนารมณ์แห่งความกตัญญู ความซื่อสัตย์ และความสามัคคี เพื่อความเจริญรุ่งเรืองสืบไป (ผู้ดูแลระบบสามารถแก้ไขสารจากนายกสมาคมได้ที่เมนูตั้งค่า)', '誠摯邀請全泰林氏宗親秉持忠孝傳家、團結互助之精神，共同傳承百年宗族文化。（管理員可於後台系統設定編輯會長致詞）', 'We warmly welcome Lim descendants across Thailand to uphold our ancestral values of loyalty, filial piety, and unity. (Administrators may update this message in Site Settings.)'),
  ('about_history', 'สมาคมตระกูลลิ้มแห่งประเทศไทย มีรากฐานจากลูกหลานตระกูลลิ้มที่สืบเชื้อสายจากบรรพชนปี่กังกงในสมัยราชวงศ์ซาง และได้รวมตัวกันก่อตั้งสมาคมในประเทศไทยอย่างเป็นทางการเมื่อวันที่ 1 เมษายน พ.ศ. 2505 ในนามสมาคมตระกูลลิ้มแห่งนครหลวงไทย ก่อนพัฒนาเป็นสมาคมตระกูลลิ้มแห่งประเทศไทยในปัจจุบัน', '泰國林氏宗親總會源遠流長，宗族血脈傳承自商朝忠臣比干公。旅泰林氏宗親於佛曆2505年（西元1962年）4月1日正式註冊成立總會，凝聚全泰宗誼並推展公益文教。', 'Tracing ancestral roots to Grand Tutor Bigan of the Shang Dynasty, Lim descendants in Thailand formally registered the association on 1 April B.E. 2505 (1962) to foster kinship, cultural preservation, and educational philanthropy.'),
  ('about_vision', 'เป็นศูนย์กลางแห่งความสามัคคี การอนุรักษ์มรดกทางวัฒนธรรม และเครือข่ายลูกหลานตระกูลลิ้มแห่งประเทศไทยที่ก้าวสู่ยุคดิจิทัลอย่างมั่นคง', '成為凝聚全泰林氏宗親情誼、弘揚宗族文化遺產並邁向數位化現代治理的永續典範。', 'To serve as a premier digital and cultural bridge uniting Lim clan members across Thailand while preserving ancestral heritage for future generations.'),
  ('about_mission', '1. เสริมสร้างความสามัคคีระหว่างสมาชิกตระกูลลิ้มทั่วประเทศ\n2. รวบรวมและอนุรักษ์พงศาวดารและคลังประวัติศาสตร์ตระกูล\n3. ส่งเสริมการศึกษาและทุนการศึกษาแก่เยาวชน\n4. ดำเนินกิจกรรมสาธารณกุศลโดยไม่เกี่ยวข้องกับการเมือง', '1. 敦睦全泰林氏宗親情誼\n2. 整理並保存宗族譜牒與歷史文物\n3. 設立獎助學金培育宗族青年英才\n4. 推展社會公益慈善（純屬宗親文化團體，不涉政治）', '1. Strengthen fellowship among Lim descendants nationwide\n2. Preserve genealogy records and historical archives\n3. Support youth education through association scholarships\n4. Conduct charitable and cultural initiatives independently of politics')
ON CONFLICT (key) DO NOTHING;
