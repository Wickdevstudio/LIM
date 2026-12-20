import type {
  AncestorNode,
  AnnouncementItem,
  ArchiveDocument,
  EventItem,
  FamilyBranch,
  FamilyRelationshipEdge,
  NewsArticle,
  ScholarshipProgram,
} from '@/types/domain';

/**
 * Verified public heritage facts & clearly labeled structural templates.
 * Used ONLY in Development Preview Mode when Supabase is not yet connected.
 * Never fabricates living member identities or unverified officer rosters.
 */
export const DEV_SETTINGS: Record<
  string,
  { value_th: string; value_zh: string; value_en: string }
> = {
  association_name: {
    value_th: 'สมาคมตระกูลลิ้มแห่งประเทศไทย',
    value_zh: '泰國林氏宗親總會',
    value_en: 'The Lim Family Association of Thailand',
  },
  headquarters_address: {
    value_th: '1100 ถนนเจริญนคร แขวงบางลำภูล่าง เขตคลองสาน กรุงเทพมหานคร 10600',
    value_zh: '泰國曼谷空訕縣邦蘭普朗區乍能那空路1100號 (10600)',
    value_en: '1100 Charoen Nakhon Rd, Bang Lamphu Lang, Khlong San, Bangkok 10600, Thailand',
  },
  office_hours: {
    value_th: 'วันจันทร์ – วันเสาร์ เวลา 09:00 – 18:00 น.',
    value_zh: '星期一至星期六 09:00 – 18:00',
    value_en: 'Monday – Saturday, 09:00 – 18:00',
  },
  contact_email: {
    value_th: 'info@lim.or.th',
    value_zh: 'info@lim.or.th',
    value_en: 'info@lim.or.th',
  },
  contact_phone: {
    value_th: 'กรุณาระบุหมายเลขโทรศัพท์สำนักงานใหญ่ใน Admin Settings',
    value_zh: '請於管理後台系統設定填寫總會電話',
    value_en: 'Configure official headquarters phone in Admin Settings',
  },
  president_message: {
    value_th:
      'ขอต้อนรับพี่น้องลูกหลานตระกูลลิ้มทุกท่านเข้าสู่แพลตฟอร์มดิจิทัลของสมาคมตระกูลลิ้มแห่งประเทศไทย เพื่อสืบสานความกตัญญูต่อบรรพชนปี่กังกง เสริมสร้างความสามัคคี และส่งต่อคุณค่าทางวัฒนธรรมสู่คนรุ่นใหม่ (ผู้ดูแลระบบสามารถแก้ไขสารจากนายกสมาคมได้โดยตรงในฐานข้อมูล)',
    value_zh:
      '謹代表泰國林氏宗親總會歡迎全泰林氏宗親使用數位服務平台，共同慎終追遠、緬懷太始祖比干公忠義精神，凝聚宗誼並培育新生代。（管理員可於後台編輯會長致詞）',
    value_en:
      'Welcome to the digital platform of The Lim Family Association of Thailand. Together we honor our ancestral heritage, strengthen kinship across all regions, and empower future generations. (Editable by Administrators in Site Settings.)',
  },
  about_history: {
    value_th:
      'ต้นกำเนิดสายโลหิตตระกูลลิ้มสืบเชื้อสายมาจากท่านปี่กังกง ข้าราชการผู้ซื่อสัตย์ในสมัยราชวงศ์ซาง สำหรับในประเทศไทย แกนนำตระกูลลิ้มได้รวมตัวกันประชุมและจดทะเบียนก่อตั้งเป็น "สมาคมตระกูลลิ้มแห่งนครหลวงไทย" อย่างเป็นทางการเมื่อวันที่ 1 เมษายน พ.ศ. 2505 ก่อนพัฒนาเป็นสมาคมตระกูลลิ้มแห่งประเทศไทย ณ ถนนเจริญนคร เขตคลองสาน กรุงเทพมหานคร',
    value_zh:
      '林氏宗族源於商朝忠臣比干公，夫人媯氏避難長林石室生子堅，周武王賜姓林。在泰國方面，旅泰林氏先賢於佛曆2505年（1962年）4月1日正式註冊成立總會，會館現設於曼谷空訕縣乍能那空路1100號。',
    value_en:
      'Tracing over 3,000 years of lineage to Grand Tutor Bigan of the Shang Dynasty, Lim clan leaders in Thailand formally registered the association on 1 April B.E. 2505 (1962), evolving into The Lim Family Association of Thailand headquartered on Charoen Nakhon Road, Bangkok.',
  },
  about_vision: {
    value_th:
      'เป็นศูนย์กลางดิจิทัลและวัฒนธรรมแห่งความสามัคคีของลูกหลานตระกูลลิ้มทั่วประเทศไทย ที่อนุรักษ์มรดกบรรพชนควบคู่กับการบริหารจัดการสมัยใหม่อย่างโปร่งใส',
    value_zh: '成為凝聚全泰林氏宗親情誼、保存百年宗族文獻並實現透明現代化會務治理的典範總會。',
    value_en:
      'To be a trusted cultural and digital home uniting Lim descendants nationwide while preserving ancestral heritage with modern institutional governance.',
  },
  about_mission: {
    value_th:
      '1. เสริมสร้างความสมัครสมานสามัคคีระหว่างสมาชิกตระกูลลิ้ม\n2. รวบรวม อนุรักษ์ และตรวจทานพงศาวดารและคลังประวัติศาสตร์\n3. ส่งเสริมการศึกษาและมอบทุนการศึกษาแก่เยาวชน\n4. ดำเนินกิจกรรมสาธารณกุศลโดยไม่เกี่ยวข้องกับการเมือง',
    value_zh:
      '1. 敦睦宗親情誼與團結互助\n2. 整理保存宗族譜牒與歷史檔案\n3. 設立獎學金扶植青年向學\n4. 推動社會公益（純屬宗親文化社團，不涉政治）',
    value_en:
      '1. Foster fellowship and solidarity among Lim descendants\n2. Preserve verified genealogy and historical archives\n3. Support youth education via association scholarships\n4. Advance non-political charitable and cultural work',
  },
};

export const HISTORICAL_MILESTONES = [
  {
    year: 'B.E. ~ -500 / Shang Dynasty',
    year_th: 'สมัยราชวงศ์ซาง (กว่า 3,000 ปี)',
    year_zh: '商朝時期（逾三千年歷史）',
    year_en: 'Shang Dynasty (3,000+ Years Ago)',
    title_th: 'ต้นกำเนิดสายโลหิตตระกูลลิ้ม (ท่านปี่กังกง)',
    title_zh: '太始祖比干公與林姓起源',
    title_en: 'Origin of the Lim (Lin) Surname — Grand Tutor Bigan',
    desc_th:
      'สืบเชื้อสายจากท่านปี่กังกง ผู้ยึดมั่นความซื่อสัตย์สุจริตและเป็นปฐมบรรพชนแห่งตระกูลลิ้ม',
    desc_zh: '比干公忠諫殉國，夫人陳氏避難長林石室誕下堅公，獲賜林姓，開枝散葉。',
    desc_en:
      'Descended from Grand Tutor Bigan, revered symbol of integrity, whose son Lin Jian founded the Lim clan.',
  },
  {
    year: '1961',
    year_th: '10 มิถุนายน พ.ศ. 2504',
    year_zh: '佛曆2504年（1961年）6月10日',
    year_en: '10 June 1961 (B.E. 2504)',
    title_th: 'การประชุมแกนนำเพื่อจัดตั้งสมาคมในประเทศไทย',
    title_zh: '旅泰林氏宗親先賢召開籌備會議',
    title_en: 'Founding Preparatory Assembly in Bangkok',
    desc_th:
      'แกนนำตระกูลลิ้มในประเทศไทยประชุมหารือเพื่อก่อตั้งองค์กรกลางในการรวมพลังลูกหลานตระกูลลิ้ม',
    desc_zh: '全泰林氏先賢齊聚商議成立宗親總會，奠定組織章程與宗旨。',
    desc_en:
      'Clan elders convened in Bangkok to establish a unifying association for Lim descendants in Thailand.',
  },
  {
    year: '1962',
    year_th: '1 เมษายน พ.ศ. 2505',
    year_zh: '佛曆2505年（1962年）4月1日',
    year_en: '1 April 1962 (B.E. 2505)',
    title_th: 'จดทะเบียนก่อตั้งสมาคมอย่างเป็นทางการ',
    title_zh: '正式註冊成立林氏宗親總會',
    title_en: 'Official Registration of the Association',
    desc_th:
      'จดทะเบียนในนาม "สมาคมตระกูลลิ้มแห่งนครหลวงไทย" ก่อนพัฒนาเป็นสมาคมตระกูลลิ้มแห่งประเทศไทย',
    desc_zh: '正式獲准註冊立案，成為全泰林氏宗親凝聚與公益服務之核心樞紐。',
    desc_en:
      'Formally registered in Thailand, later growing into The Lim Family Association of Thailand.',
  },
  {
    year: '2026',
    year_th: 'พ.ศ. 2569 (ยุคดิจิทัล)',
    year_zh: '佛曆2569年（2026年）數位轉型',
    year_en: '2026 Digital Transformation',
    title_th: 'แพลตฟอร์มดิจิทัล สมาคมตระกูลลิ้มแห่งประเทศไทย',
    title_zh: '泰國林氏宗親總會全功能數位平台啟用',
    title_en: 'Unified Digital Heritage & Member Governance Platform',
    desc_th:
      'บูรณาการทะเบียนสมาชิก บัตรสมาชิกดิจิทัล พงศาวดารตระกูล ทุนการศึกษา และคลังประวัติศาสตร์ไว้ในระบบเดียว',
    desc_zh: '整合會員數位證、族譜世系樹、獎助學金與歷史數位典藏，連結全球林氏宗親。',
    desc_en:
      'Integrating digital membership cards, subtree genealogy, scholarship workflows, and historical archives.',
  },
];

export const DEV_BRANCHES: FamilyBranch[] = [
  {
    id: '11111111-1111-4111-8111-111111111101',
    slug: 'bangkok-hq',
    code: 'HQ-BKK',
    region: 'BANGKOK_HQ',
    province: 'กรุงเทพมหานคร',
    name_th: 'สำนักงานใหญ่ กรุงเทพมหานคร',
    name_zh: '曼谷總會會館',
    name_en: 'Bangkok Headquarters',
    address_th: '1100 ถนนเจริญนคร แขวงบางลำภูล่าง เขตคลองสาน กรุงเทพมหานคร 10600',
    address_zh: '泰國曼谷空訕縣邦蘭普朗區乍能那空路1100號',
    address_en: '1100 Charoen Nakhon Rd, Khlong San, Bangkok 10600',
    phone: null,
    email: 'info@lim.or.th',
    history_th: 'ที่ทำการถาวรและหอเชิดชูบรรพชนตระกูลลิ้มแห่งประเทศไทย ริมฝั่งแม่น้ำเจ้าพระยา',
    history_zh: '泰國林氏宗親總會永久會館暨比干公宗祠所在地。',
    history_en: 'Permanent headquarters and ancestral memorial hall in Khlong San, Bangkok.',
    activities_th: 'พิธีสักการะบรรพชนประจำปี ประชุมใหญ่สามัญ และมอบทุนการศึกษา',
    activities_zh: '春秋二祭、會員大會暨獎學金頒發典禮。',
    activities_en: 'Annual ancestral ceremonies, general assemblies, and scholarship awards.',
    is_headquarters: true,
    is_active: true,
  },
  {
    id: '11111111-1111-4111-8111-111111111102',
    slug: 'north-region',
    code: 'REG-NORTH',
    region: 'NORTH',
    province: 'ภาคเหนือ',
    name_th: 'เครือข่ายสาขาภาคเหนือ (ข้อมูลโครงสร้างภูมิภาค)',
    name_zh: '泰北地區分會網絡',
    name_en: 'Northern Regional Network',
    address_th: 'ผู้ดูแลระบบสามารถเพิ่มรายละเอียดสาขาจังหวัดได้ใน Admin',
    address_zh: '管理員可於後台編輯各府分會聯絡資訊',
    address_en: 'Regional branch details configurable in Admin Branches module',
    phone: null,
    email: null,
    history_th: 'ศูนย์รวมลูกหลานตระกูลลิ้มในจังหวัดภาคเหนือ',
    history_zh: '凝聚泰北各府林氏宗親之區域網絡。',
    history_en: 'Connecting Lim family branches across Northern Thailand.',
    activities_th: 'กิจกรรมพบปะเครือญาติและสาธารณกุศลภูมิภาค',
    activities_zh: '區域宗親聯誼與公益活動。',
    activities_en: 'Regional fellowship gatherings and charitable outreach.',
    is_headquarters: false,
    is_active: true,
  },
  {
    id: '11111111-1111-4111-8111-111111111103',
    slug: 'northeast-region',
    code: 'REG-NE',
    region: 'NORTHEAST',
    province: 'ภาคตะวันออกเฉียงเหนือ',
    name_th: 'เครือข่ายสาขาภาคตะวันออกเฉียงเหนือ',
    name_zh: '泰東北地區分會網絡',
    name_en: 'Northeastern Regional Network',
    address_th: 'ผู้ดูแลระบบสามารถเพิ่มรายละเอียดสาขาจังหวัดได้ใน Admin',
    address_zh: '管理員可於後台編輯各府分會聯絡資訊',
    address_en: 'Regional branch details configurable in Admin Branches module',
    phone: null,
    email: null,
    history_th: 'ศูนย์รวมลูกหลานตระกูลลิ้มในภาคอีสาน',
    history_zh: '凝聚泰東北各府林氏宗親之區域網絡。',
    history_en: 'Connecting Lim family branches across Northeastern Thailand.',
    activities_th: 'กิจกรรมวัฒนธรรมและส่งเสริมการศึกษาเยาวชน',
    activities_zh: '青年教育支持與宗族文化推廣。',
    activities_en: 'Cultural preservation and youth scholarship coordination.',
    is_headquarters: false,
    is_active: true,
  },
  {
    id: '11111111-1111-4111-8111-111111111104',
    slug: 'east-region',
    code: 'REG-EAST',
    region: 'EAST',
    province: 'ภาคตะวันออก',
    name_th: 'เครือข่ายสาขาภาคตะวันออก',
    name_zh: '泰東地區分會網絡',
    name_en: 'Eastern Regional Network',
    address_th: 'ผู้ดูแลระบบสามารถเพิ่มรายละเอียดสาขาจังหวัดได้ใน Admin',
    address_zh: '管理員可於後台編輯各府分會聯絡資訊',
    address_en: 'Regional branch details configurable in Admin Branches module',
    phone: null,
    email: null,
    history_th: 'เครือข่ายลูกหลานตระกูลลิ้มในจังหวัดภาคตะวันออก',
    history_zh: '凝聚泰東各府林氏宗親之區域網絡。',
    history_en: 'Connecting Lim family branches across Eastern Thailand.',
    activities_th: 'กิจกรรมเชื่อมความสัมพันธ์ระหว่างสาขาและส่วนกลาง',
    activities_zh: '總會與分會交流互訪活動。',
    activities_en: 'Inter-branch cultural and community collaboration.',
    is_headquarters: false,
    is_active: true,
  },
  {
    id: '11111111-1111-4111-8111-111111111105',
    slug: 'south-region',
    code: 'REG-SOUTH',
    region: 'SOUTH',
    province: 'ภาคใต้',
    name_th: 'เครือข่ายสาขาภาคใต้',
    name_zh: '泰南地區分會網絡',
    name_en: 'Southern Regional Network',
    address_th: 'ผู้ดูแลระบบสามารถเพิ่มรายละเอียดสาขาจังหวัดได้ใน Admin',
    address_zh: '管理員可於後台編輯各府分會聯絡資訊',
    address_en: 'Regional branch details configurable in Admin Branches module',
    phone: null,
    email: null,
    history_th: 'เครือข่ายลูกหลานตระกูลลิ้มในจังหวัดภาคใต้',
    history_zh: '凝聚泰南各府林氏宗親之區域網絡。',
    history_en: 'Connecting Lim family branches across Southern Thailand.',
    activities_th: 'กิจกรรมไหว้บรรพชนและสวัสดิการสมาชิกภาคใต้',
    activities_zh: '泰南宗親祭祖與福利交流活動。',
    activities_en: 'Ancestral veneration and community support in Southern Thailand.',
    is_headquarters: false,
    is_active: true,
  },
];

export const DEV_NEWS: NewsArticle[] = [
  {
    id: '22222222-2222-4222-8222-222222222201',
    slug: 'platform-digital-launch-template',
    category_id: null,
    branch_id: '11111111-1111-4111-8111-111111111101',
    title_th: '[เนื้อหาตัวอย่าง] เปิดตัวแพลตฟอร์มดิจิทัลสมาคมตระกูลลิ้มแห่งประเทศไทย',
    title_zh: '[範例文稿] 泰國林氏宗親總會數位平台架構上線說明',
    title_en: '[Sample Template] Digital Platform Architecture for The Lim Family Association',
    excerpt_th:
      'ระบบกลางสำหรับการจัดการทะเบียนสมาชิก บัตรสมาชิกดิจิทัล พงศาวดารตระกูล และคลังประวัติศาสตร์',
    excerpt_zh: '整合會員系統、數位會員證、宗族世系樹與歷史數位典藏之一站式平台。',
    excerpt_en:
      'Unified digital system for member governance, digital ID cards, genealogy, and archives.',
    content_th:
      'บทความนี้เป็นเนื้อหาตัวอย่างสำหรับโหมดพัฒนา ผู้ดูแลระบบสามารถสร้าง แก้ไข และเผยแพร่ข่าวสารจริงได้ผ่านเมนูจัดการข่าวสารในระบบหลังบ้าน (/admin/news) พร้อมรองรับการแปล 3 ภาษา (ไทย จีน อังกฤษ) และการตั้งเวลาเผยแพร่',
    content_zh:
      '此為開發預覽範例文稿。管理員可於後台新聞管理模組 (/admin/news) 新增、編輯並排程發布正式新聞。',
    content_en:
      'This is a development preview template article. Authorized administrators can create, translate, schedule, and publish official association news through /admin/news.',
    cover_image_url: null,
    tags: ['Digital Platform', 'Association'],
    is_featured: true,
    status: 'PUBLISHED',
    scheduled_at: null,
    published_at: '2026-12-01T09:00:00Z',
    created_at: '2026-12-01T09:00:00Z',
  },
];

export const DEV_ANNOUNCEMENTS: AnnouncementItem[] = [
  {
    id: '33333333-3333-4333-8333-333333333301',
    slug: 'member-verification-notice-template',
    branch_id: null,
    priority: 'IMPORTANT',
    title_th: '[ประกาศตัวอย่าง] แนวทางการยื่นสมัครสมาชิกและปรับปรุงข้อมูลทะเบียนดิจิทัล',
    title_zh: '[範例公告] 數位會員註冊審核與資料更新流程說明',
    title_en: '[Sample Notice] Digital Membership Application & Verification Guidelines',
    content_th:
      'ผู้ประสงค์สมัครสมาชิกสามารถลงทะเบียนบัญชีและกรอกคำขอออนไลน์ผ่านหน้า /member/register โดยคำขอจะผ่านการตรวจสอบจากนายทะเบียนก่อนออกรหัสสมาชิกและบัตรสมาชิกดิจิทัล',
    content_zh:
      '申請入會者可於 /member/register 提交申請表與 PDPA 同意聲明，經會籍主任審核核准後核發正式會員編號與數位會員證。',
    content_en:
      'Prospective members may submit applications at /member/register. All applications undergo Registrar verification before Member ID and Digital Card issuance.',
    status: 'PUBLISHED',
    published_at: '2026-12-01T09:00:00Z',
    expires_at: null,
  },
];

export const DEV_EVENTS: EventItem[] = [
  {
    id: '44444444-4444-4444-8444-444444444401',
    slug: 'ancestral-veneration-template',
    branch_id: '11111111-1111-4111-8111-111111111101',
    title_th: '[กิจกรรมตัวอย่าง] พิธีสักการะบรรพชนและพบปะเครือญาติประจำปี',
    title_zh: '[範例活動] 年度祭祖大典暨宗親聯誼餐會',
    title_en: '[Sample Event] Annual Ancestral Veneration & Clan Fellowship',
    description_th:
      'กิจกรรมตัวอย่างสำหรับทดสอบระบบปฏิทินกิจกรรมและการลงทะเบียนออนไลน์ของสมาชิก ผู้ดูแลระบบสามารถกำหนดวันเวลา จำนวนที่นั่ง และวันปิดรับสมัครได้ใน /admin/events',
    description_zh: '此為活動日曆與線上報名功能範例，管理員可於後台設定名額與報名截止日。',
    description_en:
      'Sample calendar event demonstrating online registration, capacity limits, and deadlines managed via /admin/events.',
    location_th: 'สมาคมตระกูลลิ้มแห่งประเทศไทย (1100 ถนนเจริญนคร กรุงเทพฯ)',
    location_zh: '泰國林氏宗親總會會館（曼谷乍能那空路1100號）',
    location_en: 'Lim Family Association Headquarters, 1100 Charoen Nakhon Rd, Bangkok',
    cover_image_url: null,
    start_at: '2027-04-01T09:00:00+07:00',
    end_at: '2027-04-01T14:00:00+07:00',
    registration_deadline: '2027-03-25T18:00:00+07:00',
    capacity: 250,
    requires_membership: false,
    status: 'PUBLISHED',
    registered_count: 0,
  },
];

export const DEV_SCHOLARSHIPS: ScholarshipProgram[] = [
  {
    id: '55555555-5555-4555-8555-555555555501',
    slug: 'lim-scholarship-template',
    academic_year: '2569 / 2026',
    title_th: '[โครงการตัวอย่าง] ทุนการศึกษาเยาวชนตระกูลลิ้มแห่งประเทศไทย',
    title_zh: '[範例項目] 泰國林氏宗親總會獎助學金計畫',
    title_en: '[Sample Program] Lim Family Association Youth Scholarship',
    description_th:
      'โครงสร้างตัวอย่างสำหรับกองทุนการศึกษาของสมาคม รองรับการกำหนดคุณสมบัติ เอกสารประกอบ และยื่นใบสมัครออนไลน์สำหรับสมาชิกที่ผ่านการอนุมัติแล้ว',
    description_zh: '本模組支援獎學金資格說明、應備文件清單及會員線上申請審核流程。',
    description_en:
      'Template program demonstrating eligibility criteria, document checklists, and authenticated member scholarship applications.',
    eligibility_th: 'เป็นบุตรหลานสมาชิกสมาคมที่มีสถานะ Active และมีผลการเรียนตามเกณฑ์ที่คณะกรรมการกำหนด',
    eligibility_zh: '須為本會有效會員之直系子弟，並符合教育委員會訂定之成績標準。',
    eligibility_en: 'Active association members or direct descendants meeting academic criteria.',
    required_documents_th: '1. สำเนาบัตรสมาชิก\n2. ระเบียนแสดงผลการเรียน (Transcript)\n3. หนังสือรับรองสถานภาพนักศึกษา',
    required_documents_zh: '1. 會員證影本\n2. 在學成績單\n3. 在學證明書',
    required_documents_en: '1. Member ID copy\n2. Official academic transcript\n3. Certificate of enrollment',
    instructions_th: 'เข้าสู่ระบบสมาชิกและยื่นเอกสารผ่านหน้าพอร์ทัลสมาชิกภายในระยะเวลาที่กำหนด',
    instructions_zh: '請登入會員專區於申請期間內上傳相關文件。',
    instructions_en: 'Sign in to the Member Portal and submit required documents before the deadline.',
    amount_display: 'กำหนดโดยคณะกรรมการฝ่ายการศึกษา',
    application_start: '2026-12-01T00:00:00Z',
    application_end: '2027-06-30T23:59:59Z',
    status: 'OPEN',
  },
];

export const DEV_ARCHIVE: ArchiveDocument[] = [
  {
    id: '66666666-6666-4666-8666-666666666601',
    category_id: null,
    branch_id: '11111111-1111-4111-8111-111111111101',
    item_type: 'HISTORICAL_EVENT',
    access_level: 'PUBLIC',
    title_th: 'บันทึกการจดทะเบียนก่อตั้งสมาคม พ.ศ. 2505 (ค.ศ. 1962)',
    title_zh: '佛曆2505年（1962年）創會立案歷史紀錄',
    title_en: 'Founding Registration Milestone (B.E. 2505 / 1962)',
    description_th:
      'หมุดหมายการก่อตั้งสมาคมตระกูลลิ้มในประเทศไทย เมื่อวันที่ 1 เมษายน พ.ศ. 2505 เพื่อเชื่อมโยงและอนุรักษ์มรดกวงศ์ตระกูล',
    description_zh: '記錄泰國林氏宗親總會於1962年4月1日正式註冊立案之重要歷史里程碑。',
    description_en:
      'Historical milestone documenting the formal registration of the association in Bangkok on 1 April 1962.',
    event_year: 1962,
    source_credit: 'หอจดหมายเหตุดิจิทัล สมาคมตระกูลลิ้มฯ',
    status: 'PUBLISHED',
    created_at: '2026-12-01T09:00:00Z',
  },
];

export const DEV_GENEALOGY_NODES: AncestorNode[] = [
  {
    id: '77777777-7777-4777-8777-777777777701',
    linked_member_id: null,
    branch_id: '11111111-1111-4111-8111-111111111101',
    generation_id: null,
    generation_number: 1,
    poem_character_zh: '比干',
    name_th: 'ท่านปี่กังกง (ปฐมบรรพชนตระกูลลิ้ม)',
    name_zh: '比干公（林氏太始祖）',
    name_en: 'Grand Tutor Bigan (Progenitor of Clan Lim)',
    courtesy_name_zh: '少師比干',
    gender: 'MALE',
    birth_year: -1092,
    death_year: -1029,
    is_living: false,
    is_unknown_placeholder: false,
    is_incomplete: false,
    has_conflicting_records: false,
    conflict_notes: null,
    privacy_level: 'PUBLIC',
    verification_status: 'VERIFIED',
    origin_province_zh: '殷商朝歌（今河南衛輝）',
    biography_th: 'ข้าราชการผู้ซื่อสัตย์แห่งราชวงศ์ซาง ปฐมบรรพชนที่ลูกหลานตระกูลลิ้มทั่วโลกเคารพบูชา',
    biography_zh: '商朝末代忠臣，以忠直諫君聞名於史，為全球林氏宗親共同尊奉之太始祖。',
    biography_en:
      'Loyal Grand Tutor of the late Shang Dynasty revered as the ancestral progenitor of the Lim/Lin clan.',
    historical_notes: 'บันทึกตามพงศาวดารสายหลักของตระกูลลิ้ม (ข้อมูลประวัติศาสตร์สาธารณะ)',
  },
  {
    id: '77777777-7777-4777-8777-777777777702',
    linked_member_id: null,
    branch_id: '11111111-1111-4111-8111-111111111101',
    generation_id: null,
    generation_number: 2,
    poem_character_zh: '堅',
    name_th: 'ท่านหลินเจียน (ปฐมกษัตริย์พระราชทานแซ่ลิ้ม)',
    name_zh: '林堅公（受姓始祖）',
    name_en: 'Lin Jian (First Ancestor Bearing Surname Lim/Lin)',
    courtesy_name_zh: '泉',
    gender: 'MALE',
    birth_year: null,
    death_year: null,
    is_living: false,
    is_unknown_placeholder: false,
    is_incomplete: true,
    has_conflicting_records: false,
    conflict_notes: null,
    privacy_level: 'PUBLIC',
    verification_status: 'VERIFIED',
    origin_province_zh: '長林石室 / 博陵',
    biography_th: 'บุตรของท่านปี่กังกง ผู้ได้รับพระราชทานแซ่ "หลิน" (ลิ้ม) ในสมัยต้นราชวงศ์โจว',
    biography_zh: '比干公遺腹子，生於長林石室，周武王賜姓「林」，為林氏受姓始祖。',
    biography_en:
      'Posthumous son of Grand Tutor Bigan, granted the surname Lin/Lim during the early Zhou Dynasty.',
    historical_notes: 'ปีเกิดทางประวัติศาสตร์บันทึกแตกต่างกันตามแต่ละฉบับ',
  },
  {
    id: '77777777-7777-4777-8777-777777777703',
    linked_member_id: null,
    branch_id: '11111111-1111-4111-8111-111111111101',
    generation_id: null,
    generation_number: 3,
    poem_character_zh: '?',
    name_th: '[โหนดตัวอย่าง] บรรพชนสายกลาง (อยู่ระหว่างการสืบค้น)',
    name_zh: '[範例節點] 待考中間世代（未完整記錄）',
    name_en: '[Sample Placeholder] Intermediate Lineage (Incomplete Record)',
    courtesy_name_zh: null,
    gender: 'UNKNOWN',
    birth_year: null,
    death_year: null,
    is_living: false,
    is_unknown_placeholder: true,
    is_incomplete: true,
    has_conflicting_records: false,
    conflict_notes: null,
    privacy_level: 'PUBLIC',
    verification_status: 'PENDING',
    origin_province_zh: '福建 / 廣東遷徙路線（範例）',
    biography_th:
      'โหนดตัวอย่างแสดงการรองรับกรณีไม่ทราบชื่อบรรพชนหรือบันทึกยังไม่สมบูรณ์ โดยระบบจะไม่สร้างความสัมพันธ์เท็จขึ้นเอง',
    biography_zh: '此節點展示系統支援「待考祖先」與「史料不完整」標記，絕不臆測捏造世系關係。',
    biography_en:
      'Demonstrates platform support for unknown ancestor placeholders and incomplete historical links without fabrication.',
    historical_notes: null,
  },
];

export const DEV_GENEALOGY_EDGES: FamilyRelationshipEdge[] = [
  {
    id: '88888888-8888-4888-8888-888888888801',
    person_a_id: '77777777-7777-4777-8777-777777777701',
    person_b_id: '77777777-7777-4777-8777-777777777702',
    relationship_type: 'PARENT_CHILD',
    certainty_level: 'CONFIRMED',
    notes: 'Traditional lineage record',
  },
  {
    id: '88888888-8888-4888-8888-888888888802',
    person_a_id: '77777777-7777-4777-8777-777777777702',
    person_b_id: '77777777-7777-4777-8777-777777777703',
    relationship_type: 'PARENT_CHILD',
    certainty_level: 'PROBABLE',
    notes: 'Placeholder subtree demonstration',
  },
];
