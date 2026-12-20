-- ============================================================================
-- scripts/seed-dev.sql
-- DEVELOPMENT / DEMO SEED DATA ONLY
-- Run ONLY in local/staging environments to populate sample UI records.
-- Does NOT contain real living members or fabricated official officer rosters.
-- ============================================================================

INSERT INTO public.family_branches (slug, code, region, province, name_th, name_zh, name_en, address_th, is_headquarters)
VALUES
  ('bangkok-hq', 'HQ-BKK', 'BANGKOK_HQ', 'กรุงเทพมหานคร', 'สำนักงานใหญ่ กรุงเทพมหานคร', '曼谷總會會館', 'Bangkok Headquarters', '1100 ถนนเจริญนคร แขวงบางลำภูล่าง เขตคลองสาน กรุงเทพมหานคร 10600', TRUE),
  ('north-chiang-mai', 'BR-NORTH', 'NORTH', 'เชียงใหม่', 'เครือข่ายสาขาภาคเหนือ (ตัวอย่าง)', '泰北分會（範例）', 'Northern Regional Branch (Sample)', 'จังหวัดเชียงใหม่ (ข้อมูลตัวอย่างสำหรับพัฒนา)', FALSE),
  ('northeast-khon-kaen', 'BR-NE', 'NORTHEAST', 'ขอนแก่น', 'เครือข่ายสาขาภาคตะวันออกเฉียงเหนือ (ตัวอย่าง)', '泰東北分會（範例）', 'Northeastern Regional Branch (Sample)', 'จังหวัดขอนแก่น (ข้อมูลตัวอย่างสำหรับพัฒนา)', FALSE),
  ('east-chonburi', 'BR-EAST', 'EAST', 'ชลบุรี', 'เครือข่ายสาขาภาคตะวันออก (ตัวอย่าง)', '泰東分會（範例）', 'Eastern Regional Branch (Sample)', 'จังหวัดชลบุรี (ข้อมูลตัวอย่างสำหรับพัฒนา)', FALSE),
  ('south-hat-yai', 'BR-SOUTH', 'SOUTH', 'สงขลา', 'เครือข่ายสาขาภาคใต้ (ตัวอย่าง)', '泰南分會（範例）', 'Southern Regional Branch (Sample)', 'อำเภอหาดใหญ่ จังหวัดสงขลา (ข้อมูลตัวอย่างสำหรับพัฒนา)', FALSE)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.family_generations (generation_number, poem_character_zh, title_th, title_zh, title_en)
VALUES
  (1, '堅', 'บรรพชนรุ่นต้นสาย (ปี่กังกง / หลินเจียน)', '太始祖（比干公 / 林堅公）', 'Founding Ancestor Line (Bigan / Lin Jian)'),
  (140, '世', 'รุ่นที่ 140 (สายตัวอย่าง)', '第140世（範例）', '140th Generation (Sample)'),
  (141, '澤', 'รุ่นที่ 141 (สายตัวอย่าง)', '第141世（範例）', '141st Generation (Sample)'),
  (142, '綿', 'รุ่นที่ 142 (สายตัวอย่าง)', '第142世（範例）', '142nd Generation (Sample)')
ON CONFLICT (generation_number) DO NOTHING;

INSERT INTO public.news_categories (slug, name_th, name_zh, name_en)
VALUES
  ('association-news', 'ข่าวสมาคม', '總會新聞', 'Association News'),
  ('cultural-heritage', 'วัฒนธรรมและพิธีกรรม', '宗族文化與祭典', 'Cultural Heritage'),
  ('education', 'ทุนการศึกษา', '教育獎學金', 'Scholarships & Education')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.archive_categories (slug, name_th, name_zh, name_en)
VALUES
  ('historical-photos', 'ภาพถ่ายประวัติศาสตร์', '歷史照片', 'Historical Photographs'),
  ('founding-records', 'เอกสารก่อตั้งสมาคม', '創會文獻', 'Founding Records'),
  ('publications', 'หนังสืออนุสรณ์และสิ่งพิมพ์', '會刊與紀念特刊', 'Publications & Books')
ON CONFLICT (slug) DO NOTHING;
