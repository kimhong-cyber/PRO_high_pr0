export const COMPANIES = ['OFL', 'NVC', 'OMM', 'OMC', 'OMK'];
export const FUNCTIONS = ['MKT', 'ICT', 'FIN', 'OPS', 'HRM', 'ADM'];
export const BUDGET_CODES = ['IT-CCP01', 'IT-INF02', 'MKT-004', 'OPS-012', 'FIN-008', 'HRM-003', 'ADM-005'];
export const UOMS = ['Unit', 'EA', 'Case', 'Box', 'Set', 'M', 'Pack', 'License', 'Service'];
export const PRO_MANAGERS = [
  { name: 'Linh Thom', code: '002841', title: 'Manager, Procurement' },
  { name: 'Kim Mara', code: '003015', title: 'Senior Supervisor, Procurement' },
  { name: 'Thai Rithy', code: '003190', title: 'Manager, Procurement' },
  { name: 'Sao Seiha', code: '003245', title: 'Manager, Procurement' },
  { name: 'Nget Pheara', code: '003312', title: 'Senior Supervisor, Procurement' },
];
export const PROCUREMENT_OFFICERS = ['Duk Sreysros', 'Seiha Sao', 'Boroth'];

export const ITEM_CATEGORIES = [
  { id: 'Items', label: 'All Categories', isGroupHeader: true, subCategories: [] },
  {
    id: 'Raw Materials Food',
    label: 'Raw Materials Food',
    subCategories: ['Fresh', 'Main Ingredients', 'Functional Additives and Texturizers', 'Seasoning and Flavor'],
  },
  {
    id: 'Restaurant Food and Beverages',
    label: 'Restaurant Food and Beverages',
    subCategories: ['Food', 'Beverages'],
  },
  {
    id: 'Raw Materials Packaging',
    label: 'Raw Materials Packaging',
    subCategories: ['Paper and Cardboard', 'Plastics'],
  },
  {
    id: 'Packaging Materials',
    label: 'Packaging Materials',
    subCategories: ['Paper and Paperboard Packaging', 'Plastic Packaging', 'Metal Packaging', 'Seasonal Packaging'],
  },
  {
    id: 'Operations Support',
    label: 'Operations Support',
    subCategories: ['Operating Supplies', 'Operating Tools & Smallwares'],
  },
  {
    id: 'Spare Parts',
    label: 'Spare Parts',
    subCategories: ['Vehicles', 'Machineries'],
  },
  {
    id: 'Capital Expenditure (CapEx)',
    label: 'Capital Expenditure (CapEx)',
    subCategories: ['Construction', 'Machinery and Equipment', 'Vehicles & Fleet'],
  },
  {
    id: 'Trading Goods',
    label: 'Trading Goods',
    subCategories: ['Beverages', 'Processed and Packaged Foods', 'Seasonings/Flavorings'],
  },
  {
    id: 'Services',
    label: 'Services',
    subCategories: ['Garages Service', 'Logistics & Transportation', 'Professional Services'],
  },
  {
    id: 'Sales and Marketing Materials',
    label: 'Sales and Marketing Materials',
    subCategories: ['Marketing Materials', 'Trade Materials'],
  },
  {
    id: 'IT Infrastructure & Software',
    label: 'IT Infrastructure & Software',
    defaultActive: true,
    subCategories: ['IT Hardware', 'IT Software'],
  },
];

export const PROCUREMENT_CATEGORIES = ITEM_CATEGORIES.filter((c) => !c.isGroupHeader);

export const CATALOG_ITEMS = [
  // IT Infrastructure & Software
  { code: 'FI04000001', name: 'Laptop', category: 'IT Infrastructure & Software', subCategory: 'IT Hardware', kind: 'Item', price: 1200, uom: 'Unit', defaultBudget: 'IT-CCP01' },
  { code: 'IT000087', name: 'Microsoft Surface Pen', category: 'IT Infrastructure & Software', subCategory: 'IT Hardware', kind: 'Item', price: 77, uom: 'Unit', defaultBudget: 'IT-CCP01' },
  { code: 'IT000088', name: 'Microsoft Surface Wireless Mouse', category: 'IT Infrastructure & Software', subCategory: 'IT Hardware', kind: 'Item', price: 20, uom: 'Unit', defaultBudget: 'IT-CCP01' },
  { code: 'IT000091', name: 'Speed Doom CCTV', category: 'IT Infrastructure & Software', subCategory: 'IT Hardware', kind: 'Item', price: 105, uom: 'Unit', defaultBudget: 'IT-INF02' },
  { code: 'IT000092', name: 'CCTV Bullet', category: 'IT Infrastructure & Software', subCategory: 'IT Hardware', kind: 'Item', price: 81, uom: 'EA', defaultBudget: 'IT-INF02' },
  { code: 'IT000093', name: 'IT Trunk', category: 'IT Infrastructure & Software', subCategory: 'IT Hardware', kind: 'Item', price: 0.21, uom: 'M', defaultBudget: 'IT-INF02' },
  { code: 'IT000094', name: 'Electrical Port Panel', category: 'IT Infrastructure & Software', subCategory: 'IT Hardware', kind: 'Item', price: 8.5, uom: 'Unit', defaultBudget: 'IT-INF02' },
  { code: 'FI04000002', name: 'Computer (1set)', category: 'IT Infrastructure & Software', subCategory: 'IT Hardware', kind: 'Item', price: 1200, uom: 'Set', defaultBudget: 'IT-CCP01' },
  { code: 'FA05000007', name: 'Network Rack 42U Cabinet', category: 'IT Infrastructure & Software', subCategory: 'IT Hardware', kind: 'Item', price: 890, uom: 'Unit', defaultBudget: 'IT-INF02' },
  { code: 'SW02000004', name: 'Adobe Creative Cloud Annual License', category: 'IT Infrastructure & Software', subCategory: 'IT Software', kind: 'Item', price: 660, uom: 'License', defaultBudget: 'MKT-004' },
  { code: 'SW02000009', name: 'Microsoft 365 Business Premium', category: 'IT Infrastructure & Software', subCategory: 'IT Software', kind: 'Item', price: 264, uom: 'License', defaultBudget: 'IT-CCP01' },
  // Raw Materials Food
  { code: 'RMF00001', name: 'Fresh Chicken Breast (Chilled)', category: 'Raw Materials Food', subCategory: 'Fresh', kind: 'Item', price: 4.5, uom: 'Unit', defaultBudget: 'OPS-012' },
  { code: 'RMF00002', name: 'Refined Palm Frying Oil 20L', category: 'Raw Materials Food', subCategory: 'Main Ingredients', kind: 'Item', price: 28, uom: 'Unit', defaultBudget: 'OPS-012' },
  { code: 'RMF00003', name: 'Food Grade Stabilizer Blend', category: 'Raw Materials Food', subCategory: 'Functional Additives and Texturizers', kind: 'Item', price: 45, uom: 'Pack', defaultBudget: 'OPS-012' },
  { code: 'RMF00004', name: 'Dehydrated Garlic Powder 5kg', category: 'Raw Materials Food', subCategory: 'Seasoning and Flavor', kind: 'Item', price: 32, uom: 'Pack', defaultBudget: 'OPS-012' },
  // Restaurant Food and Beverages
  { code: 'RF01000003', name: 'Arabica Espresso Beans 1kg', category: 'Restaurant Food and Beverages', subCategory: 'Beverages', kind: 'Item', price: 24, uom: 'Pack', defaultBudget: 'HRM-003' },
  { code: 'RF01000005', name: 'Frozen French Fries 10kg', category: 'Restaurant Food and Beverages', subCategory: 'Food', kind: 'Item', price: 22, uom: 'Box', defaultBudget: 'OPS-012' },
  // Raw Materials Packaging
  { code: 'RM03000021', name: 'PET Preform 28mm Clear', category: 'Raw Materials Packaging', subCategory: 'Plastics', kind: 'Item', price: 420, uom: 'Box', defaultBudget: 'OPS-012' },
  { code: 'RM03000025', name: 'Corrugated Kraft Liner Roll', category: 'Raw Materials Packaging', subCategory: 'Paper and Cardboard', kind: 'Item', price: 195, uom: 'Unit', defaultBudget: 'OPS-012' },
  // Packaging Materials
  { code: 'PK01000001', name: 'Corrugated Shipping Carton 40x30', category: 'Packaging Materials', subCategory: 'Paper and Paperboard Packaging', kind: 'Item', price: 0.85, uom: 'EA', defaultBudget: 'OPS-012' },
  { code: 'PK01000002', name: 'HDPE Rigid Bottle 500mL', category: 'Packaging Materials', subCategory: 'Plastic Packaging', kind: 'Item', price: 0.18, uom: 'EA', defaultBudget: 'OPS-012' },
  { code: 'PK01000003', name: 'Aluminum Beverage Can 330mL', category: 'Packaging Materials', subCategory: 'Metal Packaging', kind: 'Item', price: 0.14, uom: 'EA', defaultBudget: 'OPS-012' },
  { code: 'PK01000004', name: 'Festive Gift Box Packaging', category: 'Packaging Materials', subCategory: 'Seasonal Packaging', kind: 'Item', price: 3.5, uom: 'EA', defaultBudget: 'MKT-004' },
  // Operations Support
  { code: 'CI04000047', name: 'Mop - Head', category: 'Operations Support', subCategory: 'Operating Supplies', kind: 'Item', price: 12, uom: 'Unit', defaultBudget: 'ADM-005' },
  { code: 'CI04000048', name: 'Industrial Floor Sanitizer 5L', category: 'Operations Support', subCategory: 'Operating Supplies', kind: 'Item', price: 18, uom: 'Unit', defaultBudget: 'ADM-005' },
  { code: 'IN01000008', name: 'Thermal Barcode Label Roll', category: 'Operations Support', subCategory: 'Operating Supplies', kind: 'Item', price: 9.5, uom: 'Box', defaultBudget: 'OPS-012' },
  { code: 'UN01000011', name: 'Corporate Polo Shirt (Embroidered)', category: 'Operations Support', subCategory: 'Operating Supplies', kind: 'Item', price: 15, uom: 'EA', defaultBudget: 'HRM-003' },
  { code: 'FN01000012', name: 'Ergonomic Office Chair', category: 'Operations Support', subCategory: 'Operating Tools & Smallwares', kind: 'Item', price: 185, uom: 'Unit', defaultBudget: 'ADM-005' },
  { code: 'FN01000015', name: 'Executive Work Desk 160cm', category: 'Operations Support', subCategory: 'Operating Tools & Smallwares', kind: 'Item', price: 320, uom: 'Unit', defaultBudget: 'ADM-005' },
  // Spare Parts
  { code: 'SP01000001', name: 'Truck Alternator Assembly 24V', category: 'Spare Parts', subCategory: 'Vehicles', kind: 'Item', price: 245, uom: 'Unit', defaultBudget: 'OPS-012' },
  { code: 'SP01000002', name: 'Conveyor Drive Belt V-Type', category: 'Spare Parts', subCategory: 'Machineries', kind: 'Item', price: 68, uom: 'Unit', defaultBudget: 'OPS-012' },
  // Capital Expenditure (CapEx)
  { code: 'LH01000003', name: 'Acoustic Partition Glass Panel', category: 'Capital Expenditure (CapEx)', subCategory: 'Construction', kind: 'Item', price: 450, uom: 'Unit', defaultBudget: 'ADM-005' },
  { code: 'CX01000002', name: 'Industrial Bottling Filler Unit', category: 'Capital Expenditure (CapEx)', subCategory: 'Machinery and Equipment', kind: 'Item', price: 14500, uom: 'Unit', defaultBudget: 'OPS-012' },
  { code: 'CX01000003', name: 'Delivery Refrigerated Van', category: 'Capital Expenditure (CapEx)', subCategory: 'Vehicles & Fleet', kind: 'Item', price: 32000, uom: 'Unit', defaultBudget: 'OPS-012' },
  // Trading Goods
  { code: 'FG000001', name: 'Vital 350mL, OEM (AM)', category: 'Trading Goods', subCategory: 'Beverages', kind: 'Item', price: 1.93, uom: 'Case', defaultBudget: 'OPS-012' },
  { code: 'FG000002', name: 'Vital 500mL, Bottled Water', category: 'Trading Goods', subCategory: 'Beverages', kind: 'Item', price: 2.40, uom: 'Case', defaultBudget: 'OPS-012' },
  { code: 'TG000003', name: 'Instant Noodle Pack (24x)', category: 'Trading Goods', subCategory: 'Processed and Packaged Foods', kind: 'Item', price: 8.5, uom: 'Case', defaultBudget: 'OPS-012' },
  { code: 'TG000004', name: 'Oyster Cooking Sauce 750mL', category: 'Trading Goods', subCategory: 'Seasonings/Flavorings', kind: 'Item', price: 14.2, uom: 'Case', defaultBudget: 'OPS-012' },
  // Sales and Marketing Materials
  { code: 'TM01000001', name: 'Product Brochure & Flyer Pack', category: 'Sales and Marketing Materials', subCategory: 'Marketing Materials', kind: 'Item', price: 220, uom: 'Pack', defaultBudget: 'MKT-004' },
  { code: 'SM01000002', name: 'In-Store POSM Display Stand', category: 'Sales and Marketing Materials', subCategory: 'Trade Materials', kind: 'Item', price: 140, uom: 'Unit', defaultBudget: 'MKT-004' },
  // Services (recorded in SAP)
  { code: 'SV01000001', name: 'Annual Firewall Security Maintenance', category: 'Services', subCategory: 'Professional Services', kind: 'Service', price: 1450, uom: 'Service', defaultBudget: 'IT-INF02' },
  { code: 'SV01000002', name: 'Office HVAC Preventive Servicing', category: 'Services', subCategory: 'Professional Services', kind: 'Service', price: 680, uom: 'Service', defaultBudget: 'ADM-005' },
  { code: 'SV01000003', name: 'Fleet Engine Diagnostics & Overhaul', category: 'Services', subCategory: 'Garages Service', kind: 'Service', price: 320, uom: 'Service', defaultBudget: 'OPS-012' },
  { code: 'SV01000004', name: 'Outsource Freight Delivery Contract', category: 'Services', subCategory: 'Logistics & Transportation', kind: 'Service', price: 540, uom: 'Service', defaultBudget: 'OPS-012' },
];

export const PRESERVICE_TEMPLATES = [
  { code: 'PRE-SRV-01', name: 'Custom Exhibition Booth Setup & Dismantle', category: 'Event & Marketing', price: 1850, uom: 'Service', defaultBudget: 'MKT-004' },
  { code: 'PRE-SRV-02', name: 'On-site Server Room Cabling & Patch Audit', category: 'IT & Infrastructure', price: 950, uom: 'Service', defaultBudget: 'IT-INF02' },
  { code: 'PRE-SRV-03', name: 'Branch Signage Fabrication & Installation', category: 'Facility Works', price: 1200, uom: 'Service', defaultBudget: 'ADM-005' },
  { code: 'PRE-SRV-04', name: 'Staff Safety & Fire Drill Training Workshop', category: 'HR & Compliance', price: 640, uom: 'Service', defaultBudget: 'HRM-003' },
];

export const VENDORS = [
  {
    id: 'V-01',
    sapCode: 'V000101',
    name: 'Leeco Technology',
    type: 'SAP Vendor',
    contact: 'Sovannarith Meas',
    phone1: '012889432',
    phone2: '095363695',
    email: 'sales@leecotech.com',
    address: '#148, St. 271, Sangkat Boeng Tumpun, Khan Meanchey, Phnom Penh',
    paymentTerms: '14 days',
    warranty: '1 Year',
    leadTime: '2-3 days',
  },
  {
    id: 'V-02',
    sapCode: 'V000102',
    name: 'CT-Shop',
    type: 'SAP Vendor',
    contact: 'Channary Sok',
    phone1: '098765434',
    phone2: '017445522',
    email: 'procurement@ctshop.com.kh',
    address: '#45, Monivong Blvd, Sangkat Srah Chork, Khan Daun Penh, Phnom Penh',
    paymentTerms: '14 days',
    warranty: '1 Year',
    leadTime: '2-3 days',
  },
  {
    id: 'V-03',
    name: 'Vertex AV Solutions',
    type: 'Pre Vendor',
    contact: 'Dara Pich',
    phone1: '089223344',
    phone2: '096778899',
    email: 'hello@vertexav.kh',
    address: '#88, Russian Federation Blvd, Khan Tuol Kouk, Phnom Penh',
    paymentTerms: '14 days',
    warranty: '1 Year',
    leadTime: '2-3 days',
  },
  {
    id: 'V-04',
    name: "Kiran's Corner Store",
    type: 'Pre Vendor',
    contact: 'Tob Layhour',
    phone1: '098765434',
    phone2: '095363695',
    email: 'nova@vision.hotmail',
    address: '#269Eo, St.245 (Mao Tse Toung Blvd) S/K Tumnob Tuek, Khan Chamkaar Mon, Phnom Penh',
    paymentTerms: 'COD',
    warranty: '6 Months',
    leadTime: '1-2 days',
  },
  {
    id: 'V-05',
    sapCode: 'V000105',
    name: 'Chelsa Salcious Wholesale',
    type: 'SAP Vendor',
    contact: 'Chelsa Salcious',
    phone1: '098765434',
    phone2: '095363695',
    email: 'chelsa@salcious.hotmail',
    address: '#269Eo, St.245 (Mao Tse Toung Blvd) S/K Tumnob Tuek, Khan Chamkaar Mon, Phnom Penh',
    paymentTerms: 'COD',
    warranty: '1 Year',
    leadTime: '3-5 days',
  },
  {
    id: 'V-06',
    sapCode: 'V000106',
    name: 'Techwiz Solution',
    type: 'SAP Vendor',
    contact: 'Vicheka Keo',
    phone1: '012456789',
    phone2: '081456789',
    email: 'quotes@techwiz.kh',
    address: '#19, Norodom Blvd, Khan Chamkar Mon, Phnom Penh',
    paymentTerms: '30 days',
    warranty: '2 Years',
    leadTime: '3-4 days',
  },
  {
    id: 'V-07',
    sapCode: 'V000107',
    name: 'eCam Solution., Ltd',
    type: 'SAP Vendor',
    contact: 'Ratha Chhim',
    phone1: '077901234',
    phone2: '093901234',
    email: 'b2b@ecamsolution.com',
    address: '#72, Kampuchea Krom Blvd, Khan 7 Makara, Phnom Penh',
    paymentTerms: '14 days',
    warranty: '1 Year',
    leadTime: '2-3 days',
  },
  {
    id: 'V-08',
    sapCode: 'V000108',
    name: 'Nexora IT Supplies',
    type: 'SAP Vendor',
    contact: 'Bopha Lim',
    phone1: '015334455',
    phone2: '092334455',
    email: 'sales@nexorait.com',
    address: '#312, St. 2004, Khan Sen Sok, Phnom Penh',
    paymentTerms: 'Net 15',
    warranty: '1 Year',
    leadTime: '3 days',
  },
  {
    id: 'V-09',
    name: 'BrightPrint Systems',
    type: 'Pre Vendor',
    contact: 'Sothy Nhem',
    phone1: '069778811',
    phone2: '',
    email: 'orders@brightprint.kh',
    address: '#54, St. 315, Khan Tuol Kouk, Phnom Penh',
    paymentTerms: '50% upfront, 50% on delivery',
    warranty: '1 Year',
    leadTime: '5 working days',
  },
  {
    id: 'V-10',
    sapCode: 'V000110',
    name: 'CoreLink Networks',
    type: 'SAP Vendor',
    contact: 'Kosal Heng',
    phone1: '011229900',
    phone2: '097229900',
    email: 'enterprise@corelink.kh',
    address: '#105, Preah Sihanouk Blvd, Khan BKK, Phnom Penh',
    paymentTerms: 'Net 30',
    warranty: '1 Year',
    leadTime: '2-4 days',
  },
];

const REQUESTERS = [
  { name: 'Heng Dara', id: '005102', role: 'Operations Executive', func: 'OPS', phone: '012889900' },
  { name: 'Chea Sokdara', id: '004921', role: 'Supervisor, Graphic Design', func: 'MKT', phone: '098765434' },
  { name: 'Sokha Chenda', id: '004112', role: 'IT Infrastructure Lead', func: 'ICT', phone: '012445678' },
  { name: 'Vannak Sophal', id: '003884', role: 'Operations Coordinator', func: 'OPS', phone: '093812345' },
  { name: 'Ratanak Serey', id: '004503', role: 'Finance Analyst', func: 'FIN', phone: '077234561' },
  { name: 'Chenda Vannak', id: '004789', role: 'Brand Marketing Specialist', func: 'MKT', phone: '089654321' },
  { name: 'Sophal Rithy', id: '003510', role: 'Facility Supervisor', func: 'ADM', phone: '015998877' },
  { name: 'Serey Chantha', id: '004225', role: 'HR Operations Officer', func: 'HRM', phone: '096334411' },
  { name: 'Rithy Sokha', id: '003992', role: 'Network Engineer', func: 'ICT', phone: '012776655' },
  { name: 'Chantha Ratanak', id: '004618', role: 'Supply Chain Planner', func: 'OPS', phone: '081554433' },
  { name: 'Duk Sreysros', id: '003240', role: 'Procurement Officer', func: 'PRO', phone: '092112233' },
  { name: 'Seiha Sao', id: '003388', role: 'Senior Buyer', func: 'PRO', phone: '093445566' },
  { name: 'Boroth', id: '003491', role: 'Procurement Specialist', func: 'PRO', phone: '017889900' },
];

const REASONS = [
  'We need these laptops for our next big project to run smoother and quieter across the design and engineering teams.',
  'Quarterly IT equipment replenishment for newly onboarded staff and workstation upgrades.',
  'Could we get replacement surveillance cameras and network panels for the warehouse expansion?',
  'Time to request essential office supplies and maintenance materials before month-end audit.',
  'Urgent requirement to stock up merchandise goods and packaging materials for Q4 distribution.',
  'Preventive servicing and facility safety upgrades needed across Phnom Penh headquarters.',
  'Let us arrange acoustic partitions and ergonomic chairs for the renovated meeting rooms.',
  'Annual software licenses renewal to maintain uninterrupted creative and productivity workflows.',
];

function pad6(n) {
  return String(n).padStart(6, '0');
}

function makeDate(dayOffset) {
  // Nov 2026 dates matching Figma screenshots
  const base = new Date(2026, 10, 1); // 2026-11-01
  base.setDate(base.getDate() + (dayOffset % 30));
  const y = base.getFullYear();
  const m = String(base.getMonth() + 1).padStart(2, '0');
  const d = String(base.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const SHIP_TO_PRESETS = [
  {
    id: 'head-office',
    label: 'Head Office',
    address: 'No.888k, 3rd Floor, St 598, Sangkat Toul Songke, Khan Russeykeo, Phnom Penh, Cambodia.',
  },
  {
    id: 'branch-271',
    label: 'Branch Office (St. 271)',
    address: '#148, St. 271, Sangkat Boeng Tumpun, Khan Meanchey, Phnom Penh, Cambodia.',
  },
  {
    id: 'central-wh',
    label: 'Central Warehouse',
    address: 'National Road 4, Khan Kamboul, Phnom Penh, Cambodia.',
  },
];

export function buildSeedData() {
  // 1) Generate 60 PR Records matching Figma layout + SAP status rules
  const prs = [];
  for (let i = 1; i <= 60; i++) {
    const req = REQUESTERS[(i - 1) % REQUESTERS.length];
    const bu = i === 23 ? 'NVC' : COMPANIES[(i - 1) % 3 === 0 ? 0 : (i % 5)];
    const code = `PR-${pad6(i)}`;

    // Realistic status distribution with exact 5 Pending items initially (i = 1, 2, 5, 24, 25)
    let status = 'Approved';
    if (i === 1 || i === 2 || i === 5 || i === 24 || i === 25) status = 'Pending';
    else if (i === 3 || i === 4 || i === 28 || i === 42) status = 'Drafted';
    else if (i === 6 || i === 33) status = 'Closed';
    else if (i === 7 || i === 29 || i === 47) status = 'Rejected';
    else status = 'Approved';

    const isDraft = status === 'Drafted';
    const isSrv = i === 4 || i === 13 || i === 22 || i === 31 || i === 40 || i === 52;

    // SAP status logic: Posted | Blank | Failed
    // When Blank or Failed -> DocNum is '' and Posted Dt is ''
    let sapStatus = 'Posted';
    if (isDraft || status === 'Pending' || status === 'Rejected' || isSrv || i % 7 === 0 || i === 11 || i === 19 || i === 27 || i === 36 || i === 44 || i === 55) {
      sapStatus = 'Blank';
    } else if (i === 7 || i === 18 || i === 32 || i === 46 || i === 58) {
      sapStatus = 'Failed';
    }

    const docNum = sapStatus === 'Posted' ? `26000${String(100 + ((i * 37) % 899)).padStart(3, '0')}` : '';
    const postedDt = sapStatus === 'Posted' ? makeDate(i + 12) : '';

    // Line items
    const itemA = isSrv
      ? PRESERVICE_TEMPLATES[(i - 1) % PRESERVICE_TEMPLATES.length]
      : CATALOG_ITEMS[(i - 1) % CATALOG_ITEMS.length];
    const itemB = isSrv
      ? PRESERVICE_TEMPLATES[i % PRESERVICE_TEMPLATES.length]
      : CATALOG_ITEMS[(i + 2) % CATALOG_ITEMS.length];

    let items;
    if (i === 1) {
      // Exact match to Figma PR-000001 detail screenshot
      items = [
        {
          id: 'li-1-1',
          company: 'OFL',
          code: 'FI04000001',
          name: 'Laptop',
          description: 'Macbook Pro, Apple M4 Max, Ram 36GB, Storage 1TB',
          qty: 1,
          uom: 'Unit',
          unitPrice: 1200,
          budgetCode: 'IT-CCP01',
          totalPrice: 1200,
        },
        {
          id: 'li-1-2',
          company: 'OFL',
          code: 'FI04000001',
          name: 'Laptop',
          description: 'Asus ROG strix G16 (2026) G615, Core i9-290HX Plus, GeForce RTX 5080, 64GB DDR5 RAM, 2TB PCIe 4.0 SSD Storage',
          qty: 1,
          uom: 'Unit',
          unitPrice: 1200,
          budgetCode: 'IT-CCP01',
          totalPrice: 1200,
        },
      ];
    } else if (isDraft) {
      items = [];
    } else {
      const qty1 = (i % 4) + 1;
      const qty2 = (i % 3) + 1;
      items = [
        {
          id: `li-${i}-1`,
          company: bu,
          code: itemA.code,
          name: itemA.name,
          description: `${itemA.name} — Standard specification for ${req.func} operations`,
          qty: qty1,
          uom: itemA.uom,
          unitPrice: itemA.price,
          budgetCode: itemA.defaultBudget,
          totalPrice: Number((qty1 * itemA.price).toFixed(2)),
        },
      ];
      if (i % 2 === 0) {
        items.push({
          id: `li-${i}-2`,
          company: bu,
          code: itemB.code,
          name: itemB.name,
          description: `${itemB.name} — Supplemental requirement`,
          qty: qty2,
          uom: itemB.uom,
          unitPrice: itemB.price,
          budgetCode: itemB.defaultBudget,
          totalPrice: Number((qty2 * itemB.price).toFixed(2)),
        });
      }
    }

    const totalAmount = items.reduce((s, x) => s + Number(x.totalPrice || 0), 0);
    const expectedDt = makeDate(i - 1);
    const requestedDate = isDraft ? '-' : makeDate(i + 5);

    const activities = [
      {
        title: `${req.name} Created`,
        actor: req.name,
        role: req.role,
        time: `${makeDate(i + 4)} 10:55:11`,
        status: null,
        comment: REASONS[(i - 1) % REASONS.length],
      },
    ];
    if (status === 'Approved' || status === 'Closed') {
      activities.push({
        title: 'Sub Function Manager Propose',
        actor: 'Huon Vongnorin',
        role: 'Sub Function Manager',
        time: `${makeDate(i + 5)} 14:12:08`,
        status: 'Approved',
        comment: 'Checked and Approved',
      });
      activities.push({
        title: 'Function Manager Propose',
        actor: 'Lim Eric',
        role: 'Function Manager',
        time: `${makeDate(i + 6)} 09:20:45`,
        status: 'Approved',
        comment: 'Approved for procurement processing.',
      });
    } else if (status === 'Rejected') {
      activities.push({
        title: 'Sub Function Manager Propose',
        actor: 'Huon Vongnorin',
        role: 'Sub Function Manager',
        time: `${makeDate(i + 5)} 12:34:29`,
        status: 'Approved',
        comment: 'Checked and Approved',
      });
      activities.push({
        title: 'Function Manager Propose',
        actor: 'Tang Kimheng',
        role: 'Function Manager',
        time: `${makeDate(i + 6)} 16:05:19`,
        status: 'Rejected',
        comment: 'This should NOT be APPROVED — please revise specification.',
      });
    }

      const canHaveOfficer = status === 'Approved' || status === 'Closed';
      prs.push({
      id: code,
      formNo: isDraft ? 'Drafted' : code,
      code,
      requester: req.name,
      requesterId: req.id,
      requesterRole: req.role,
      requesterPhone: req.phone,
      bu,
      func: req.func,
      reason: REASONS[(i - 1) % REASONS.length],
      remark: i % 3 === 0 ? 'This requisition is pretty urgent.' : '',
      budgetCodeRequired: true,
      mode: isSrv ? 'Pre-Service' : 'Item',
      srv: isSrv,
      totalAmount,
      expectedDt,
      status,
      requestedDate,
      requestedDateTime: isDraft ? '-' : `${requestedDate} 10:55:11`,
      docNum,
      postedDt,
      sapStatus,
      claimedBy: i === 2 ? 'Admin Admin' : null,
      assignedTo: 'Kauv Seth Pisal',
      assignedOfficer: canHaveOfficer && i % 4 !== 0 ? PROCUREMENT_OFFICERS[i % PROCUREMENT_OFFICERS.length] : '',
      assignedBy: canHaveOfficer && i % 4 !== 0 ? ['Linh Thom', 'Thai Rithy', 'Sao Seiha'][i % 3] : '',
      assignedOfficerDate: canHaveOfficer && i % 4 !== 0 ? `${makeDate(i + 6)} 09:35:10` : '',
      managerSeen: !canHaveOfficer ? true : i % 4 !== 0,
      officerSeen: i % 3 !== 0,
      category: isSrv ? 'Services' : (CATALOG_ITEMS.find((c) => c.code === items[0]?.code)?.category || 'IT Infrastructure & Software'),
      taskStartedDate: `${expectedDt} 10:55:11`,
      taskEndDate: `${expectedDt} 10:55:11`,
      items,
      activities,
      attachments: [
        { name: 'Dummy_Document.pdf', size: '1.2 MB', uploadedAt: '2026-11-10 12:34:29' },
        { name: 'Proof_of_something.jpg', size: '480 KB', uploadedAt: '2026-11-10 12:34:29' },
      ],
    });
  }

  // 2) Generate 60 PQ Records linked to Approved PRs and Direct
  // Keep the latest 8 assigned Approved PRs unstarted (no PQ/PA/PO yet) for Procurement Officer "Assigned to Me"
  const allApprovedPrs = prs.filter((p) => p.status === 'Approved');
  const approvedPrs = allApprovedPrs.slice(0, Math.max(1, allApprovedPrs.length - 8));
  const pqStatuses = ['Pending', 'In Progress', 'Selected', 'Rejected', 'Voided'];
  const pqs = [];
  for (let i = 1; i <= 60; i++) {
    const code = `PQ-${pad6(i)}`;
    const vIdx = (i - 1) % VENDORS.length;
    const vendor = VENDORS[vIdx];
    const round = Math.floor((i - 1) / VENDORS.length);
    const pair = Math.floor(round / 2);
    const isSecondInPair = round % 2 === 1;

    // Give select vendor groups realistic 3rd & 4th offers on the same PR / Direct source
    let effectivePair = pair;
    let quoteOrder = !isSecondInPair ? '1st Offer' : '2nd Offer';
    if (vIdx === 0 && (round === 2 || round === 3)) {
      effectivePair = 0;
      quoteOrder = round === 2 ? '3rd Offer' : '4th Offer';
    } else if (vIdx === 3 && (round === 4 || round === 5)) {
      effectivePair = 0;
      quoteOrder = round === 4 ? '3rd Offer' : '4th Offer';
    } else if ((vIdx === 2 || vIdx === 5 || vIdx === 7) && round === 4) {
      effectivePair = 0;
      quoteOrder = '3rd Offer';
    } else if (round === 5) {
      effectivePair = 1;
      quoteOrder = '3rd Offer';
    }

    const isDirect = (vIdx + effectivePair * 3) % 5 === 0;
    const sourcePr = isDirect ? null : approvedPrs[(vIdx * 3 + effectivePair) % approvedPrs.length];
    const source = isDirect ? 'Direct' : sourcePr.code;
    const company = sourcePr ? sourcePr.bu : COMPANIES[(vIdx + effectivePair) % 3];
    const status = i <= 3 ? 'Rejected' : i === 4 || i === 10 ? 'Selected' : i === 9 ? 'Pending' : pqStatuses[(i + 1) % 4];
    const createdBy = REQUESTERS[9 + (i % 3)].name;
    const isSrv = vendor.type === 'Pre Vendor' && effectivePair % 2 === 0;

    const baseItems = sourcePr && sourcePr.items.length
      ? sourcePr.items.map((it, idx) => {
          const baseFactor = 0.96 + ((vIdx % 4) * 0.03);
          const factor = isSecondInPair || quoteOrder !== '1st Offer' ? baseFactor * 0.92 : baseFactor;
          const up = Math.max(5, Math.round(it.unitPrice * factor));
          return {
            id: `pqi-${i}-${idx + 1}`,
            company,
            code: it.code,
            name: it.name,
            description: it.description,
            qty: it.qty,
            uom: it.uom,
            unitPrice: up,
            budgetCode: it.budgetCode,
            source,
            totalPrice: Number((up * it.qty).toFixed(2)),
          };
        })
      : [
          {
            id: `pqi-${i}-1`,
            company,
            code: 'FI04000001',
            name: 'Laptop',
            description: 'Macbook Pro, Apple M4 Max, Ram 36GB, Storage 1TB',
            qty: 1,
            uom: 'Unit',
            unitPrice: 1200,
            budgetCode: 'IT-CCP01',
            source: 'Direct',
            totalPrice: 1200,
          },
          {
            id: `pqi-${i}-2`,
            company,
            code: 'FI04000001',
            name: 'Laptop',
            description: 'Asus ROG strix G16 (2026) G615, Core i9-290HX Plus, GeForce RTX 5080, 64GB DDR5 RAM, 2TB PCIe 4.0 SSD Storage',
            qty: 1,
            uom: 'Unit',
            unitPrice: 1200,
            budgetCode: 'IT-CCP01',
            source: 'Direct',
            totalPrice: 1200,
          },
        ];

    const subTotal = baseItems.reduce((s, x) => s + Number(x.totalPrice || 0), 0);
    const discountPct = i % 6 === 0 ? 5 : 0;
    const discountAmt = Number(((subTotal * discountPct) / 100).toFixed(2));
    const vatPct = i % 4 === 0 ? 10 : 0;
    const vatAmt = Number((((subTotal - discountAmt) * vatPct) / 100).toFixed(2));
    const amountDue = Number((subTotal - discountAmt + vatAmt).toFixed(2));

    pqs.push({
      id: code,
      quoteNo: code,
      quoteOrder,
      category: CATALOG_ITEMS.find((c) => c.code === baseItems[0]?.code)?.category || 'IT Infrastructure & Software',
      vendorId: vendor.id,
      vendorName: vendor.name,
      vendorType: vendor.type,
      preVendor: vendor.type === 'Pre Vendor',
      vendorContact: vendor.contact,
      phone1: vendor.phone1,
      phone2: vendor.phone2,
      email: vendor.email,
      address: vendor.address,
      vendorRef: `VND_${1200 + i * 17}_XYZ${i}`,
      paymentTerms: vendor.paymentTerms,
      tradeTerms: 'CIF Phnom Penh',
      warranty: vendor.warranty,
      leadTime: vendor.leadTime,
      specifications: 'Standard OEM Warranty & Delivery Included',
      srv: isSrv,
      issuedDate: makeDate(i - 1),
      requiredDate: makeDate(i + 20),
      validUntil: makeDate(i + 30),
      subTotal,
      discountPct,
      discountAmt,
      vatPct,
      vatAmt,
      amountDue,
      createdBy,
      source,
      company,
      status,
      quoteRemark: 'This vendor offer good price and several warranty policy',
      buyerRemark: '',
      ownerRemark: '',
      items: baseItems,
      activities: [
        {
          title: `${createdBy} Created Quotation`,
          actor: createdBy,
          role: 'Procurement Officer',
          time: `${makeDate(i)} 12:34:29`,
          status: null,
          comment: 'Remark : This vendor offer good price and several warranty policy',
        },
        ...(status === 'Selected'
          ? [
              {
                title: 'Procurement Manager Selected Quotation',
                actor: 'Vong Noy',
                role: 'Function Manager',
                time: `${makeDate(i + 1)} 14:20:00`,
                status: 'Selected',
                comment: 'Skip the PA, this vendor goes straight to PO',
              },
            ]
          : []),
      ],
      attachments: [
        { name: `${vendor.name.replace(/[^a-zA-Z0-9]/g, '_')}_Quote_20261120.pdf`, size: '940 KB', uploadedAt: '2026-11-10 12:34:29' },
        { name: `${vendor.name.replace(/[^a-zA-Z0-9]/g, '_')}_Warranty.jpg`, size: '310 KB', uploadedAt: '2026-11-10 12:34:29' },
      ],
    });
  }

  // Assign realistic quote-compare group statuses across each (vendor, PR/Direct) group:
  // - 'winner': winning PQ is Selected, all other PQs in the group are Rejected
  // - 'loser': all PQs in the group are Rejected
  // - 'comparing': 1st & last offers selected for PA are In Progress, unselected PQs in the group are Pending
  // - 'pending': all PQs in the group are Pending
  const pqGroupsMap = new Map();
  for (const q of pqs) {
    const key = `${q.vendorId || q.vendorName}::${q.source || 'Direct'}`;
    if (!pqGroupsMap.has(key)) pqGroupsMap.set(key, []);
    pqGroupsMap.get(key).push(q);
  }
  const orderRank = (o) => {
    const m = String(o || '').match(/(\d+)/);
    return m ? Number(m[1]) : 99;
  };
  const groupOutcomes = ['winner', 'comparing', 'loser', 'comparing', 'winner', 'pending', 'loser', 'winner', 'comparing', 'pending'];
  let gIdx = 0;
  for (const grp of pqGroupsMap.values()) {
    grp.sort((a, b) => orderRank(a.quoteOrder) - orderRank(b.quoteOrder));
    const outcome = groupOutcomes[gIdx % groupOutcomes.length];
    gIdx += 1;

    grp.forEach((q, idx) => {
      let nextStatus = 'Pending';
      if (outcome === 'winner') {
        nextStatus = idx === grp.length - 1 ? 'Selected' : 'Rejected';
      } else if (outcome === 'loser') {
        nextStatus = 'Rejected';
      } else if (outcome === 'comparing') {
        const isFirstOrLast = idx === 0 || idx === grp.length - 1;
        nextStatus = isFirstOrLast ? 'In Progress' : 'Pending';
      } else {
        nextStatus = 'Pending';
      }
      q.status = nextStatus;
      // Keep activities in sync with status
      q.activities = q.activities.filter((a) => a.status !== 'Selected');
      if (nextStatus === 'Selected') {
        q.activities.push({
          title: 'Procurement Manager Selected Quotation',
          actor: 'Vong Noy',
          role: 'Function Manager',
          time: `${q.issuedDate} 14:20:00`,
          status: 'Selected',
          comment: 'Winning quotation selected from quote comparison',
        });
      }
    });
  }

  // 3) Generate 60 PA Records
  const paStatuses = ['Pending', 'In Progress', 'Approved', 'Rejected', 'Drafted'];
  const pas = [];
  for (let i = 1; i <= 60; i++) {
    const code = `PA-${pad6(i)}`;
    const status = i === 1 ? 'Pending' : i === 2 ? 'Drafted' : i === 4 || i === 8 ? 'Approved' : i === 3 || i === 5 || i === 6 ? 'Rejected' : paStatuses[(i + 1) % 4];
    const isDraft = status === 'Drafted';
    const vendorA = VENDORS[1]; // CT-Shop
    const vendorB = VENDORS[0]; // Leeco Technology
    const vendorC = VENDORS[2]; // Vertex AV Solutions
    const chosenVendor = i === 1 ? vendorB : VENDORS[(i + 1) % VENDORS.length];
    const chosenPq = pqs[(i - 1) % pqs.length];
    const prSource = approvedPrs[(i - 1) % approvedPrs.length].code;
    const company = COMPANIES[(i - 1) % 3 === 0 ? 0 : (i % 5)];
    const createdBy = REQUESTERS[9 + (i % 3)].name;
    const isSrv = i % 10 === 0 || i === 8 || i === 9;

    const compVendors = [
      {
        vendorId: vendorA.id,
        vendorName: vendorA.name,
        preVendor: false,
        firstPq: 'PQ-000277',
        lastPq: 'PQ-000277',
        firstPrices: [3400, 3560],
        lastPrices: [3400, 3560],
        discountType: 'none',
        discountVal: 0,
        vatPct: 10,
        leadTime: '2-3 days',
        paymentTerm: '14 days',
        specification: 'Standard',
        warranty: '1 Year',
        tradeTerm: 'DDP',
      },
      {
        vendorId: vendorB.id,
        vendorName: vendorB.name,
        preVendor: false,
        firstPq: 'PQ-000229',
        lastPq: 'PQ-000229',
        firstPrices: [3300, 3400],
        lastPrices: [3300, 3400],
        discountType: 'none',
        discountVal: 0,
        vatPct: 10,
        leadTime: '2-3 days',
        paymentTerm: '14 days',
        specification: 'Meets all specs',
        warranty: '1 Year',
        tradeTerm: 'DDP',
      },
      {
        vendorId: vendorC.id,
        vendorName: vendorC.name,
        preVendor: true,
        firstPq: 'PQ-000237',
        lastPq: 'PQ-000237',
        firstPrices: [3300, 3400],
        lastPrices: [3300, 3400],
        discountType: 'amount',
        discountVal: 20,
        vatPct: 0,
        leadTime: '2-3 days',
        paymentTerm: '14 days',
        specification: 'Equivalent',
        warranty: '1 Year',
        tradeTerm: 'EXW',
      },
    ];

    const summaryItems = i === 1
      ? [
          {
            id: 'pai-1-1',
            company: 'OFL',
            source: prSource,
            code: 'FI04000001',
            name: 'Laptop',
            description: 'Macbook Pro, Apple M4 Max, Ram 36GB, Storage 1TB',
            qty: 1,
            uom: 'Unit',
            previousPrice: 2800,
            targetPrice: 3000,
            chosenPq: chosenPq.code,
            chosenVendor: chosenVendor.name,
            unitPrice: 1200,
            budgetCode: 'IT-CCP01',
            totalPrice: 1200,
            awardedVendorIdx: 1,
            awardedOffer: 'last',
          },
          {
            id: 'pai-1-2',
            company: 'OFL',
            source: prSource,
            code: 'FI04000001',
            name: 'Laptop',
            description: 'Asus ROG strix G16 (2026) G615, Core i9-290HX Plus, GeForce RTX 5080, 64GB DDR5 RAM, 2TB PCIe 4.0 SSD Storage',
            qty: 1,
            uom: 'Unit',
            previousPrice: 1790,
            targetPrice: 3200,
            chosenPq: chosenPq.code,
            chosenVendor: chosenVendor.name,
            unitPrice: 1200,
            budgetCode: 'IT-CCP01',
            totalPrice: 1200,
            awardedVendorIdx: 1,
            awardedOffer: 'last',
          },
        ]
      : chosenPq.items.map((it, idx) => ({
          id: `pai-${i}-${idx + 1}`,
          company,
          source: prSource,
          code: it.code,
          name: it.name,
          description: it.description,
          qty: it.qty,
          uom: it.uom,
          previousPrice: Math.round(it.unitPrice * 1.1),
          targetPrice: it.unitPrice,
          chosenPq: chosenPq.code,
          chosenVendor: chosenVendor.name,
          unitPrice: it.unitPrice,
          budgetCode: it.budgetCode,
          totalPrice: it.totalPrice,
          awardedVendorIdx: 1,
          awardedOffer: 'last',
        }));

    const totalPrice = i === 1 ? 2400 : summaryItems.reduce((s, x) => s + Number(x.totalPrice || 0), 0);

    pas.push({
      id: code,
      formNo: isDraft ? 'Drafted' : code,
      code,
      chosenVendor: chosenVendor.name,
      chosenPq: chosenPq.code,
      justification: 'We choose ' + chosenVendor.name + ', because this supplier offered best price for each item and meet the specifications and requirement.',
      totalPrice,
      subTotalDue: totalPrice,
      discountPct: 0,
      discountAmt: 0,
      vatPct: 10,
      freightFee: 0,
      clearanceFee: 0,
      prSource,
      createdBy,
      requesterName: 'Chea Sokdara',
      requesterId: '004921',
      requesterRole: 'Supervisor, Graphic Design',
      requesterFunc: 'MKT',
      requesterPhone: '098765434',
      company,
      srv: isSrv,
      mode: isSrv ? 'Pre-Service' : 'Item',
      createDate: makeDate(i - 1),
      expectedDate: '2026-11-30',
      status,
      proManager: PRO_MANAGERS[1], // Kim Mara - 003015
      claimedBy: null,
      assignedTo: 'Kauv Seth Pisal',
      compVendors,
      summaryItems,
      activities: [
        {
          title: `${createdBy} Created`,
          actor: createdBy,
          role: 'Procurement Officer',
          time: `${makeDate(i)} 12:34:29`,
          status: null,
          comment: 'This is very urgent but require to check everything carefully before approved.',
        },
        ...(status === 'Approved'
          ? [
              {
                title: 'PRO Unit Manager Reviewed',
                actor: PRO_MANAGERS[1].name,
                role: 'PRO Unit Manager',
                time: `${makeDate(i + 1)} 15:10:00`,
                status: 'Approved',
                comment: 'Check and Approved',
              },
            ]
          : []),
      ],
      attachments: [
        { name: 'Dummy_Document.pdf', size: '1.1 MB', uploadedAt: '2026-11-10 12:34:29' },
        { name: 'Proof_of_something.jpg', size: '512 KB', uploadedAt: '2026-11-10 12:34:29' },
      ],
    });
  }

  const PO_CREATORS = ['Duk Sreysros', 'Seiha Sao', 'Boroth', 'Sev Nin', 'Heng Vanna', 'Touch Borey', 'Leang Srey Pov', 'Nguon Pisey'];
  const pos = [];
  const poTotal = 45;
  for (let i = 1; i <= poTotal; i++) {
    const code = `PO-${String(i).padStart(6, '0')}`;
    const isDraft = i === 4 || i === 5;
    let status = 'Approved';
    if (i === 1 || i === 2 || i === 3 || i === 6 || i >= 43) status = 'Pending';
    else if (isDraft) status = 'Drafted';
    else if (i === 7 || i === 25) status = 'Closed';
    else if (i === 8 || i === 18) status = 'Rejected';
    else if (i >= 19 && i <= 24) status = 'In Progress';

    const vendor = VENDORS[(i - 1) % VENDORS.length];
    const company = 'OFL';
    const isSrv = i % 9 === 5;
    const payTerm = i % 3 === 1 ? 'COD' : 'CR30';
    const createdBy = PO_CREATORS[(i - 1) % PO_CREATORS.length];
    const requester = REQUESTERS[(i - 1) % REQUESTERS.length];
    const prSource = i === 1 ? 'PR-000014' : approvedPrs[(i - 1) % approvedPrs.length].code;
    const chosenPq = i === 1 ? 'PQ-000001' : `PQ-${String(((i - 1) % 30) + 1).padStart(6, '0')}`;
    const linkedPaId = i % 3 === 0 ? null : `PA-${String(((i - 1) % 20) + 1).padStart(6, '0')}`;

    const items =
      i === 1
        ? [
            {
              id: `poi-1-1`,
              company: 'OFL',
              source: 'PR-000014',
              code: 'FI04000001',
              name: 'Laptop',
              description: 'Macbook Pro, Apple M4 Max, Ram 36GB, Storage 1TB',
              qty: 1,
              prQty: 1,
              uom: 'Unit',
              chosenPq: 'PQ-000001',
              chosenVendor: vendor.name,
              unitPrice: 1200,
              discountPct: 0,
              budgetCode: 'IT-CCP01',
              totalPrice: 1200,
              remark: '',
            },
            {
              id: `poi-1-2`,
              company: 'OFL',
              source: 'PR-000014',
              code: 'FI04000001',
              name: 'Laptop',
              description: 'Asus ROG strix G16 (2026) G615, Core i9-290HX Plus, GeForce RTX 5080, 64GB DDR5 RAM, 2TB PCIe 4.0 SSD Storage',
              qty: 1,
              prQty: 1,
              uom: 'Unit',
              chosenPq: 'PQ-000001',
              chosenVendor: vendor.name,
              unitPrice: 1200,
              discountPct: 0,
              budgetCode: 'IT-CCP01',
              totalPrice: 1200,
              remark: '',
            },
          ]
        : [
            {
              id: `poi-${i}-1`,
              company,
              source: prSource,
              code: isSrv ? '' : CATALOG_ITEMS[i % CATALOG_ITEMS.length].code,
              name: isSrv ? PRESERVICE_TEMPLATES[i % PRESERVICE_TEMPLATES.length].name : CATALOG_ITEMS[i % CATALOG_ITEMS.length].name,
              description: isSrv ? PRESERVICE_TEMPLATES[i % PRESERVICE_TEMPLATES.length].desc : CATALOG_ITEMS[i % CATALOG_ITEMS.length].desc,
              qty: (i % 3) + 1,
              prQty: (i % 3) + 1,
              uom: isSrv ? 'Service' : CATALOG_ITEMS[i % CATALOG_ITEMS.length].uom,
              chosenPq,
              chosenVendor: vendor.name,
              unitPrice: isSrv ? 1200 : CATALOG_ITEMS[i % CATALOG_ITEMS.length].price,
              discountPct: 0,
              budgetCode: CATALOG_ITEMS[i % CATALOG_ITEMS.length].budgetCode,
              totalPrice: ((i % 3) + 1) * (isSrv ? 1200 : CATALOG_ITEMS[i % CATALOG_ITEMS.length].price),
              remark: '',
            },
          ];

    const subTotalDue = items.reduce((s, x) => s + Number(x.totalPrice || 0), 0);
    const discountPct = 0;
    const discountAmt = 0;
    const vatPct = i === 1 ? 10 : i % 4 === 0 ? 10 : 0;
    const vatAmt = Number((((subTotalDue - discountAmt) * vatPct) / 100).toFixed(2));
    const totalPrice = isDraft ? 0 : Number((subTotalDue - discountAmt + vatAmt).toFixed(2));
    const createdDate = makeDate(i - 1);
    const requestedDate = isDraft ? '-' : `2026-11-${String(((i * 3) % 24) + 5).padStart(2, '0')}`;
    const sapStatus = isDraft ? 'Blank' : i === 6 || i === 18 ? 'Failed' : i === 2 || i === 3 ? 'Blank' : 'Posted';
    const docNum = sapStatus === 'Posted' ? `26000${String(200 + ((i * 41) % 799)).padStart(3, '0')}` : '';
    const postedDt = sapStatus === 'Posted' ? makeDate(i + 10) : '';

    pos.push({
      id: code,
      formNo: isDraft ? 'Drafted' : code,
      code,
      createdDate,
      expectedDate: '2026-11-30',
      deliveryDate: '2026-11-12',
      requestedDate,
      docNum,
      postedDt,
      sapStatus,
      company,
      vendorId: vendor.id,
      vendorType: vendor.type,
      chosenVendor: vendor.name,
      vendorContact: vendor.contact,
      phone1: vendor.phone1,
      phone2: vendor.phone2,
      email: vendor.email,
      address: vendor.address,
      vendorRef: `TH_VN_${87560 + i}`,
      payToName: vendor.name,
      payToAddress: vendor.address,
      shipToLabel: 'Head Office',
      shipToAddress: SHIP_TO_PRESETS[0].address,
      paymentTerm: payTerm,
      srv: isSrv,
      mode: isSrv ? 'Pre-Service' : 'Item',
      paymentDue: totalPrice,
      subTotalDue,
      discountPct,
      discountAmt,
      vatPct,
      vatAmt,
      totalPrice,
      requester: requester.name,
      requesterId: requester.id,
      requesterRole: requester.role,
      requesterFunc: requester.func,
      requesterPhone: requester.phone,
      prSource,
      chosenPq,
      linkedPaId,
      createdBy,
      status,
      claimedBy: null,
      assignedTo: 'Kauv Seth Pisal',
      remark: 'Example of the remark. remark written will show here.',
      proManager: PRO_MANAGERS[1],
      changeHistory:
        status === 'Approved' && (i === 9 || i === 10)
          ? [`${items[0]?.name || 'Laptop'} ${(items[0]?.qty || 1) + 1} ${items[0]?.uom || 'Unit'} → ${items[0]?.name || 'Laptop'} ${items[0]?.qty || 1} ${items[0]?.uom || 'Unit'}`]
          : [],
      items,
      activities: [
        {
          title: `${createdBy} Created`,
          actor: requester.name,
          role: requester.role,
          time: '2026-11-10 12:34:29',
          status: null,
          comment: 'This is very urgent but require to check everything carefully before approved.',
        },
        ...(status === 'Approved'
          ? [
              {
                title: 'DMD (Approve / Edit PO)',
                actor: 'Kauv Seth Pisal',
                role: 'Function Manager',
                time: `${createdDate} 15:20:00`,
                status: 'Approved',
                comment: 'Checked and Approved',
              },
            ]
          : []),
      ],
      attachments:
        i >= 43
          ? []
          : [
              { name: 'Dummy_Document.pdf', size: '1.1 MB', uploadedAt: '2026-11-10 12:34:29' },
              { name: 'Proof_of_something.jpg', size: '512 KB', uploadedAt: '2026-11-10 12:34:29' },
            ],
    });
  }

  return ensureCompletedFlowDemoData({ prs, pqs, pas, pos });
}

export function ensureCompletedFlowDemoData(data) {
  if (!data || !Array.isArray(data.prs) || !Array.isArray(data.pqs) || !Array.isArray(data.pas) || !Array.isArray(data.pos)) {
    return data;
  }
  const req = REQUESTERS.find((r) => r.name === 'Heng Dara') || REQUESTERS[0];
  const specs = [
    {
      prCode: 'PR-000091',
      pqCode: 'PQ-000191',
      paCode: 'PA-000091',
      poCode: 'PO-000091',
      grpId: 'grp-pr91',
      officer: 'Duk Sreysros',
      bu: 'OFL',
      func: 'IT',
      category: 'IT Infrastructure & Software',
      item: { code: 'FI04000001', name: 'Laptop', qty: 2, uom: 'Unit', unitPrice: 1200, budgetCode: 'IT-CCP01', description: 'Macbook Pro, Apple M4 Max, Ram 36GB, Storage 1TB', remark: 'For engineering team' },
      reason: 'Full end-to-end completed procurement workflow (PR → Quotation → PA → PO Issued).',
      prDate: '2026-11-21',
      prTime: '2026-11-21 10:15 AM',
      prApprovedTime: '2026-11-21 02:40 PM',
      officerTime: '2026-11-22 09:35 AM',
      pqDate: '2026-11-23',
      pqTime: '2026-11-23 11:20 AM',
      paDate: '2026-11-24',
      paTime: '2026-11-24 03:15 PM',
      poDate: '2026-11-25',
      poTime: '2026-11-25 04:10 PM',
      expectedDt: '2026-11-28',
      vendorIdx: 0,
      docSuffix: '091',
    },
    {
      prCode: 'PR-000092',
      pqCode: 'PQ-000192',
      paCode: 'PA-000092',
      poCode: 'PO-000092',
      grpId: 'grp-pr92',
      officer: 'Boroth',
      bu: 'OMM',
      func: 'Operations',
      category: 'Operations Support',
      item: { code: 'IT000091', name: 'Speed Doom CCTV', qty: 4, uom: 'Unit', unitPrice: 105, budgetCode: 'OPS-012', description: 'Warehouse security surveillance upgrade', remark: 'Urgent warehouse install' },
      reason: 'Completed warehouse CCTV procurement across all approval and PO stages.',
      prDate: '2026-11-26',
      prTime: '2026-11-26 08:45 AM',
      prApprovedTime: '2026-11-26 01:15 PM',
      officerTime: '2026-11-27 10:05 AM',
      pqDate: '2026-11-28',
      pqTime: '2026-11-28 02:30 PM',
      paDate: '2026-11-29',
      paTime: '2026-11-29 11:10 AM',
      poDate: '2026-11-30',
      poTime: '2026-11-30 03:50 PM',
      expectedDt: '2026-12-05',
      vendorIdx: 1,
      docSuffix: '092',
    },
  ];

  specs.forEach((sp) => {
    const v = VENDORS[sp.vendorIdx] || VENDORS[0];
    const total = sp.item.qty * sp.item.unitPrice;
    if (!data.prs.some((p) => p.id === sp.prCode || p.code === sp.prCode)) {
      data.prs.unshift({
        id: sp.prCode,
        code: sp.prCode,
        formNo: sp.prCode,
        requester: req.name,
        requesterId: req.id,
        requesterRole: req.role,
        requesterFunc: req.func,
        requesterPhone: req.phone,
        bu: sp.bu,
        func: sp.func,
        expectedDt: sp.expectedDt,
        reason: sp.reason,
        srv: false,
        mode: 'Item',
        status: 'Approved',
        totalAmount: total,
        requestedDate: sp.prDate,
        requestedDateTime: sp.prTime,
        docNum: `260000${sp.docSuffix}`,
        postedDt: sp.prApprovedTime,
        sapStatus: 'Posted',
        claimedBy: null,
        assignedTo: 'Kauv Seth Pisal',
        assignedOfficer: sp.officer,
        assignedBy: PRO_MANAGERS[0].name,
        assignedOfficerDate: sp.officerTime,
        managerSeen: true,
        officerSeen: true,
        category: sp.category,
        taskStartedDate: sp.prTime,
        taskEndDate: sp.prApprovedTime,
        items: [{ id: `${sp.prCode}-i1`, ...sp.item }],
        activities: [
          { title: 'PR Created', actor: req.name, role: req.role, time: sp.prTime, status: null, comment: 'Submitted purchase requisition.' },
          { title: 'PR Approved', actor: 'Kauv Seth Pisal', role: 'Function Manager', time: sp.prApprovedTime, status: 'Approved', comment: 'Checked and Approved.' },
          { title: `Assigned to ${sp.officer}`, actor: PRO_MANAGERS[0].name, role: 'Procurement Manager', time: sp.officerTime, status: 'Pending', comment: `Assigned PR to Procurement Officer ${sp.officer}.` },
        ],
        attachments: [{ name: 'Dummy_Document.pdf', size: '1.2 MB', uploadedAt: sp.prTime }],
      });
    }
    if (!data.pqs.some((q) => q.id === sp.pqCode || q.quoteNo === sp.pqCode)) {
      data.pqs.unshift({
        id: sp.pqCode,
        quoteNo: sp.pqCode,
        quoteOrder: '1st Offer',
        quoteGroupId: sp.grpId,
        source: sp.prCode,
        company: sp.bu,
        vendorId: v.id,
        vendorName: v.name,
        vendorType: v.type,
        preVendor: false,
        vendorRef: `QTN-2026-${sp.docSuffix}`,
        currency: 'USD',
        issuedDate: sp.pqDate,
        validUntil: sp.expectedDt,
        paymentTerm: 'Net 30',
        srv: false,
        mode: 'Item',
        category: sp.category,
        amountDue: total,
        createdBy: sp.officer,
        status: 'Selected',
        items: [{ id: `${sp.pqCode}-i1`, code: sp.item.code, name: sp.item.name, qty: sp.item.qty, uom: sp.item.uom, unitPrice: sp.item.unitPrice, discountPct: 0, vatPct: 0, total, description: sp.item.description }],
        activities: [{ title: 'Quotation Created', actor: sp.officer, role: 'Procurement Officer', time: sp.pqTime, status: 'Selected', comment: 'Selected quotation for PA.' }],
        attachments: [],
      });
    }
    if (!data.pas.some((a) => a.id === sp.paCode || a.code === sp.paCode)) {
      data.pas.unshift({
        id: sp.paCode,
        code: sp.paCode,
        formNo: sp.paCode,
        prSource: sp.prCode,
        company: sp.bu,
        chosenVendor: v.name,
        chosenPq: sp.pqCode,
        totalPrice: total,
        srv: false,
        justification: 'Best offer with immediate stock availability.',
        createDate: sp.paDate,
        expectedDate: sp.expectedDt,
        createdBy: sp.officer,
        assignedTo: PRO_MANAGERS[0].name,
        status: 'Approved',
        summaryItems: [{ code: sp.item.code, name: sp.item.name, qty: sp.item.qty, uom: sp.item.uom, unitPrice: sp.item.unitPrice, description: sp.item.description }],
        activities: [{ title: 'PA Approved', actor: PRO_MANAGERS[0].name, role: 'Procurement Manager', time: sp.paTime, status: 'Approved', comment: 'Approved for PO issuance.' }],
        attachments: [],
      });
    }
    if (!data.pos.some((o) => o.id === sp.poCode || o.formNo === sp.poCode)) {
      data.pos.unshift({
        id: sp.poCode,
        formNo: sp.poCode,
        code: sp.poCode,
        createdDate: sp.poDate,
        expectedDate: sp.expectedDt,
        deliveryDate: sp.expectedDt,
        requestedDate: sp.prDate,
        docNum: `450000${sp.docSuffix}`,
        postedDt: sp.poTime,
        sapStatus: 'Posted',
        company: sp.bu,
        vendorId: v.id,
        vendorType: v.type,
        chosenVendor: v.name,
        vendorContact: v.contact,
        phone1: v.phone1,
        phone2: v.phone2,
        email: v.email,
        address: v.address,
        vendorRef: `QTN-2026-${sp.docSuffix}`,
        payToName: v.name,
        payToAddress: v.address,
        shipToLabel: 'Head Office',
        shipToAddress: SHIP_TO_PRESETS[0].address,
        paymentTerm: 'Net 30',
        srv: false,
        mode: 'Item',
        paymentDue: total,
        subTotalDue: total,
        discountPct: 0,
        discountAmt: 0,
        vatPct: 0,
        vatAmt: 0,
        totalPrice: total,
        requester: req.name,
        requesterId: req.id,
        requesterRole: req.role,
        requesterFunc: req.func,
        requesterPhone: req.phone,
        prSource: sp.prCode,
        chosenPq: sp.pqCode,
        linkedPaId: sp.paCode,
        paSource: sp.paCode,
        createdBy: sp.officer,
        status: 'Approved',
        claimedBy: null,
        assignedTo: 'Kauv Seth Pisal',
        remark: 'Completed end-to-end purchase order.',
        proManager: PRO_MANAGERS[1],
        changeHistory: [],
        items: [{ id: `${sp.poCode}-i1`, code: sp.item.code, name: sp.item.name, qty: sp.item.qty, uom: sp.item.uom, unitPrice: sp.item.unitPrice, budgetCode: sp.item.budgetCode, description: sp.item.description, source: sp.prCode, chosenPq: sp.pqCode }],
        activities: [{ title: 'PO Issued', actor: 'Kauv Seth Pisal', role: 'Function Manager', time: sp.poTime, status: 'Approved', comment: 'Checked and Approved' }],
        attachments: [],
      });
    }
  });

  // Additional PRs for Requester (Heng Dara) covering all Sourcing Statuses
  const requesterDemoSpecs = [
    {
      prCode: 'PR-000093',
      status: 'Approved',
      sapStatus: 'Posted',
      bu: 'OFL',
      func: 'IT',
      category: 'IT Infrastructure & Software',
      officer: '',
      assignedBy: '',
      officerTime: '',
      reason: 'Upgrade meeting room display and video conferencing equipment.',
      prDate: '2026-12-01',
      prTime: '2026-12-01 09:15 AM',
      prApprovedTime: '2026-12-01 01:30 PM',
      expectedDt: '2026-12-10',
      docSuffix: '093',
      item: { code: 'IT000084', name: '4K Smart Conference Display', qty: 2, uom: 'Unit', unitPrice: 950, budgetCode: 'IT-CCP01', description: '75-inch 4K interactive display with wireless screen sharing', remark: 'Boardroom A & B' },
      activities: [
        { title: 'PR Created', actor: req.name, role: req.role, time: '2026-12-01 09:15 AM', status: null, comment: 'Submitted purchase requisition.' },
        { title: 'PR Approved', actor: 'Kauv Seth Pisal', role: 'Function Manager', time: '2026-12-01 01:30 PM', status: 'Approved', comment: 'Approved for procurement.' },
      ],
    },
    {
      prCode: 'PR-000094',
      status: 'Approved',
      sapStatus: 'Posted',
      bu: 'OFL',
      func: 'Operations',
      category: 'IT Infrastructure & Software',
      officer: 'Duk Sreysros',
      assignedBy: PRO_MANAGERS[0].name,
      officerTime: '2026-12-02 10:10 AM',
      reason: 'High-capacity backup NAS storage for branch office backups.',
      prDate: '2026-12-02',
      prTime: '2026-12-02 08:40 AM',
      prApprovedTime: '2026-12-02 09:50 AM',
      expectedDt: '2026-12-12',
      docSuffix: '094',
      item: {
        code: 'IT000085',
        name: 'Enterprise NAS Server',
        qty: 1,
        uom: 'Unit',
        unitPrice: 1850,
        budgetCode: 'IT-CCP01',
        description: '8-bay rackmount NAS with redundant power supply',
        remark: 'Need confirmation on RAID drive capacity',
        specRequests: [
          {
            id: 'spec-pr94-1',
            requestedBy: 'Duk Sreysros',
            requestedRole: 'Procurement Officer',
            requestedAt: '2026-12-02 11:05 AM',
            requestNote: 'Please confirm required total usable TB capacity and whether 10GbE SFP+ modules should be included.',
            requestFiles: [],
            status: 'Pending',
            answerNote: '',
            answeredBy: '',
            answeredAt: '',
            answerFiles: [],
          },
        ],
      },
      activities: [
        { title: 'PR Created', actor: req.name, role: req.role, time: '2026-12-02 08:40 AM', status: null, comment: 'Submitted purchase requisition.' },
        { title: 'PR Approved', actor: 'Kauv Seth Pisal', role: 'Function Manager', time: '2026-12-02 09:50 AM', status: 'Approved', comment: 'Checked and Approved.' },
        { title: 'Assigned to Duk Sreysros', actor: PRO_MANAGERS[0].name, role: 'Procurement Manager', time: '2026-12-02 10:10 AM', status: 'Pending', comment: 'Assigned PR to Procurement Officer Duk Sreysros.' },
        { title: 'Specification Requested', actor: 'Duk Sreysros', role: 'Procurement Officer', time: '2026-12-02 11:05 AM', status: 'Pending', comment: 'Enterprise NAS Server: Please confirm required total usable TB capacity and whether 10GbE SFP+ modules should be included.' },
      ],
    },
    {
      prCode: 'PR-000095',
      status: 'Approved',
      sapStatus: 'Posted',
      bu: 'OMM',
      func: 'Operations',
      category: 'Operations Support',
      officer: 'Seiha Sao',
      assignedBy: PRO_MANAGERS[1].name,
      officerTime: '2026-12-03 09:45 AM',
      reason: 'Warehouse barcode scanners and thermal label printers.',
      prDate: '2026-12-03',
      prTime: '2026-12-03 08:20 AM',
      prApprovedTime: '2026-12-03 09:15 AM',
      expectedDt: '2026-12-14',
      docSuffix: '095',
      pqCode: 'PQ-000195',
      item: { code: 'OPS00042', name: 'Wireless Barcode Scanner', qty: 6, uom: 'Unit', unitPrice: 180, budgetCode: 'OPS-012', description: '2D rugged wireless handheld barcode scanner with cradle', remark: 'Warehouse inbound team' },
      activities: [
        { title: 'PR Created', actor: req.name, role: req.role, time: '2026-12-03 08:20 AM', status: null, comment: 'Submitted purchase requisition.' },
        { title: 'PR Approved', actor: 'Kauv Seth Pisal', role: 'Function Manager', time: '2026-12-03 09:15 AM', status: 'Approved', comment: 'Approved.' },
        { title: 'Assigned to Seiha Sao', actor: PRO_MANAGERS[1].name, role: 'Procurement Manager', time: '2026-12-03 09:45 AM', status: 'Pending', comment: 'Assigned PR to Procurement Officer Seiha Sao.' },
      ],
    },
    {
      prCode: 'PR-000096',
      status: 'Closed',
      sapStatus: 'Posted',
      bu: 'OFL',
      func: 'Admin',
      category: 'Office Supplies & Furniture',
      officer: 'Boroth',
      assignedBy: PRO_MANAGERS[0].name,
      officerTime: '2026-12-04 10:00 AM',
      reason: 'Ergonomic office chairs for temporary project team (closed manually).',
      prDate: '2026-12-04',
      prTime: '2026-12-04 08:30 AM',
      prApprovedTime: '2026-12-04 09:20 AM',
      expectedDt: '2026-12-15',
      docSuffix: '096',
      item: { code: 'ADM00019', name: 'Ergonomic Mesh Chair', qty: 5, uom: 'Unit', unitPrice: 165, budgetCode: 'ADM-004', description: 'High-back ergonomic office chair with lumbar support', remark: 'Reallocated from existing stock' },
      activities: [
        { title: 'PR Created', actor: req.name, role: req.role, time: '2026-12-04 08:30 AM', status: null, comment: 'Submitted purchase requisition.' },
        { title: 'PR Approved', actor: 'Kauv Seth Pisal', role: 'Function Manager', time: '2026-12-04 09:20 AM', status: 'Approved', comment: 'Approved.' },
        { title: 'Assigned to Boroth', actor: PRO_MANAGERS[0].name, role: 'Procurement Manager', time: '2026-12-04 10:00 AM', status: 'Pending', comment: 'Assigned PR to Procurement Officer Boroth.' },
        { title: 'PR Closed', actor: 'Boroth', role: 'Procurement Officer', time: '2026-12-05 03:20 PM', status: 'Closed', comment: 'Closed manually after stock reallocation.' },
      ],
    },
    {
      prCode: 'PR-000097',
      status: 'Rejected',
      sapStatus: 'Blank',
      bu: 'OFL',
      func: 'IT',
      category: 'IT Infrastructure & Software',
      officer: '',
      assignedBy: '',
      officerTime: '',
      reason: 'Additional tablet devices for field survey.',
      prDate: '2026-12-05',
      prTime: '2026-12-05 09:00 AM',
      prApprovedTime: '',
      expectedDt: '2026-12-18',
      docSuffix: '',
      item: { code: 'IT000077', name: 'Android Field Tablet', qty: 4, uom: 'Unit', unitPrice: 320, budgetCode: 'IT-CCP01', description: '11-inch rugged tablet with LTE support', remark: 'Out of Q4 budget' },
      activities: [
        { title: 'PR Created', actor: req.name, role: req.role, time: '2026-12-05 09:00 AM', status: null, comment: 'Submitted purchase requisition.' },
        { title: 'PR Rejected', actor: 'Kauv Seth Pisal', role: 'Function Manager', time: '2026-12-05 02:15 PM', status: 'Rejected', comment: 'Deferred to next quarter budget cycle.' },
      ],
    },
    {
      prCode: 'PR-000098',
      formNo: 'Drafted',
      status: 'Drafted',
      sapStatus: 'Blank',
      bu: 'OFL',
      func: 'Admin',
      category: 'Office Supplies & Furniture',
      officer: '',
      assignedBy: '',
      officerTime: '',
      reason: 'Draft request for Q1 stationery and printer toner replenishment.',
      prDate: '2026-12-06',
      prTime: '-',
      prApprovedTime: '',
      expectedDt: '2026-12-22',
      docSuffix: '',
      item: { code: 'ADM00005', name: 'Laser Printer Toner Cartridge', qty: 10, uom: 'Box', unitPrice: 65, budgetCode: 'ADM-004', description: 'Black high-yield toner cartridge', remark: 'Draft in progress' },
      activities: [],
    },
    {
      prCode: 'PR-000099',
      status: 'Approved',
      sapStatus: 'Posted',
      bu: 'OFL',
      func: 'IT',
      category: 'IT Infrastructure & Software',
      officer: 'Duk Sreysros',
      assignedBy: PRO_MANAGERS[0].name,
      officerTime: '2026-12-07 09:30 AM',
      reason: 'Network switch upgrade for branch server room (PO awaiting approval).',
      prDate: '2026-12-07',
      prTime: '2026-12-07 08:15 AM',
      prApprovedTime: '2026-12-07 09:00 AM',
      expectedDt: '2026-12-24',
      docSuffix: '099',
      pqCode: 'PQ-000199',
      pqStatus: 'Selected',
      paCode: 'PA-000199',
      poCode: 'PO-000199',
      item: { code: 'IT000099', name: '24-Port Gigabit Managed Switch', qty: 3, uom: 'Unit', unitPrice: 420, budgetCode: 'IT-CCP01', description: 'Layer-2+ PoE+ managed rackmount network switch', remark: 'Branch server rack' },
      activities: [
        { title: 'PR Created', actor: req.name, role: req.role, time: '2026-12-07 08:15 AM', status: null, comment: 'Submitted purchase requisition.' },
        { title: 'PR Approved', actor: 'Kauv Seth Pisal', role: 'Function Manager', time: '2026-12-07 09:00 AM', status: 'Approved', comment: 'Checked and Approved.' },
        { title: 'Assigned to Duk Sreysros', actor: PRO_MANAGERS[0].name, role: 'Procurement Manager', time: '2026-12-07 09:30 AM', status: 'Pending', comment: 'Assigned PR to Procurement Officer Duk Sreysros.' },
      ],
    },
  ];

  requesterDemoSpecs.forEach((ds) => {
    const total = ds.item.qty * ds.item.unitPrice;
    if (!data.prs.some((p) => p.id === ds.prCode || p.code === ds.prCode)) {
      data.prs.unshift({
        id: ds.prCode,
        code: ds.prCode,
        formNo: ds.formNo || ds.prCode,
        requester: req.name,
        requesterId: req.id,
        requesterRole: req.role,
        requesterFunc: req.func,
        requesterPhone: req.phone,
        bu: ds.bu,
        func: ds.func,
        expectedDt: ds.expectedDt,
        reason: ds.reason,
        remark: ds.item.remark || '',
        budgetCodeRequired: true,
        srv: false,
        mode: 'Item',
        status: ds.status,
        totalAmount: total,
        requestedDate: ds.prDate,
        requestedDateTime: ds.prTime,
        docNum: ds.docSuffix ? `260000${ds.docSuffix}` : '',
        postedDt: ds.prApprovedTime || '',
        sapStatus: ds.sapStatus,
        claimedBy: null,
        assignedTo: 'Kauv Seth Pisal',
        assignedOfficer: ds.officer,
        assignedBy: ds.assignedBy,
        assignedOfficerDate: ds.officerTime,
        managerSeen: true,
        officerSeen: true,
        category: ds.category,
        taskStartedDate: ds.prTime === '-' ? ds.prDate : ds.prTime,
        taskEndDate: ds.prApprovedTime || ds.prDate,
        items: [{ id: `${ds.prCode}-i1`, ...ds.item }],
        activities: ds.activities,
        attachments: ds.status === 'Drafted' ? [] : [{ name: 'Dummy_Document.pdf', size: '1.2 MB', uploadedAt: ds.prTime }],
      });
    }
    if (ds.pqCode && !data.pqs.some((q) => q.id === ds.pqCode || q.quoteNo === ds.pqCode)) {
      const v = VENDORS[2] || VENDORS[0];
      data.pqs.unshift({
        id: ds.pqCode,
        quoteNo: ds.pqCode,
        quoteOrder: '1st Offer',
        quoteGroupId: `grp-${ds.prCode.toLowerCase()}`,
        source: ds.prCode,
        company: ds.bu,
        vendorId: v.id,
        vendorName: v.name,
        vendorType: v.type,
        preVendor: false,
        vendorRef: `QTN-2026-${ds.docSuffix}`,
        currency: 'USD',
        issuedDate: '2026-12-04',
        validUntil: ds.expectedDt,
        paymentTerm: 'Net 30',
        srv: false,
        mode: 'Item',
        category: ds.category,
        amountDue: total,
        createdBy: ds.officer,
        status: ds.pqStatus || 'In Progress',
        items: [{ id: `${ds.pqCode}-i1`, code: ds.item.code, name: ds.item.name, qty: ds.item.qty, uom: ds.item.uom, unitPrice: ds.item.unitPrice, discountPct: 0, vatPct: 0, total, description: ds.item.description }],
        activities: [{ title: 'Quotation Created', actor: ds.officer, role: 'Procurement Officer', time: '2026-12-04 11:00 AM', status: ds.pqStatus || 'In Progress', comment: 'Quotation opened for vendor comparison.' }],
        attachments: [],
      });
    }
    if (ds.paCode && !data.pas.some((a) => a.id === ds.paCode || a.code === ds.paCode)) {
      const v = VENDORS[2] || VENDORS[0];
      data.pas.unshift({
        id: ds.paCode,
        code: ds.paCode,
        formNo: ds.paCode,
        prSource: ds.prCode,
        company: ds.bu,
        chosenVendor: v.name,
        chosenPq: ds.pqCode,
        totalPrice: total,
        srv: false,
        justification: 'Best price and lead time.',
        createDate: '2026-12-08',
        expectedDate: ds.expectedDt,
        createdBy: ds.officer,
        assignedTo: PRO_MANAGERS[0].name,
        status: 'Approved',
        summaryItems: [{ code: ds.item.code, name: ds.item.name, qty: ds.item.qty, uom: ds.item.uom, unitPrice: ds.item.unitPrice, description: ds.item.description, source: ds.prCode }],
        activities: [{ title: 'PA Approved', actor: PRO_MANAGERS[0].name, role: 'Procurement Manager', time: '2026-12-08 02:00 PM', status: 'Approved', comment: 'Approved for PO creation.' }],
        attachments: [],
      });
    }
    if (ds.poCode && !data.pos.some((o) => o.id === ds.poCode || o.formNo === ds.poCode)) {
      const v = VENDORS[2] || VENDORS[0];
      data.pos.unshift({
        id: ds.poCode,
        formNo: ds.poCode,
        code: ds.poCode,
        createdDate: '2026-12-09',
        expectedDate: ds.expectedDt,
        deliveryDate: ds.expectedDt,
        requestedDate: ds.prDate,
        docNum: '',
        postedDt: '',
        sapStatus: 'Blank',
        company: ds.bu,
        vendorId: v.id,
        vendorType: v.type,
        chosenVendor: v.name,
        vendorContact: v.contact,
        phone1: v.phone1,
        phone2: v.phone2,
        email: v.email,
        address: v.address,
        vendorRef: `QTN-2026-${ds.docSuffix}`,
        payToName: v.name,
        payToAddress: v.address,
        shipToLabel: 'Head Office',
        shipToAddress: SHIP_TO_PRESETS[0].address,
        paymentTerm: 'Net 30',
        srv: false,
        mode: 'Item',
        paymentDue: total,
        subTotalDue: total,
        discountPct: 0,
        discountAmt: 0,
        vatPct: 0,
        vatAmt: 0,
        totalPrice: total,
        requester: req.name,
        requesterId: req.id,
        requesterRole: req.role,
        requesterFunc: req.func,
        requesterPhone: req.phone,
        prSource: ds.prCode,
        chosenPq: ds.pqCode,
        linkedPaId: ds.paCode,
        paSource: ds.paCode,
        createdBy: ds.officer,
        status: 'Pending',
        claimedBy: null,
        assignedTo: 'Kauv Seth Pisal',
        remark: 'PO submitted and awaiting Function Manager approval.',
        proManager: PRO_MANAGERS[0],
        changeHistory: [],
        items: [{ id: `${ds.poCode}-i1`, code: ds.item.code, name: ds.item.name, qty: ds.item.qty, uom: ds.item.uom, unitPrice: ds.item.unitPrice, budgetCode: ds.item.budgetCode, description: ds.item.description, source: ds.prCode, chosenPq: ds.pqCode }],
        activities: [{ title: 'PO Submitted', actor: ds.officer, role: 'Procurement Officer', time: '2026-12-09 10:15 AM', status: 'Pending', comment: 'Submitted PO for approval.' }],
        attachments: [],
      });
    }
  });
  return ensureFlowLinkageConsistency(data);
}

export function ensureFlowLinkageConsistency(data) {
  if (!data || !Array.isArray(data.prs) || !Array.isArray(data.pqs) || !Array.isArray(data.pas) || !Array.isArray(data.pos)) {
    return data;
  }

  const prByCode = new Map(data.prs.map((p) => [p.code, p]));
  const pqByCode = new Map();
  data.pqs.forEach((q) => {
    if (q.quoteNo) pqByCode.set(q.quoteNo, q);
    if (q.id) pqByCode.set(q.id, q);
  });

  // 0. Ensure Drafted PRs stay Drafted (and are never referenced as prSource by PQs/PAs/POs)
  data.prs.forEach((pr) => {
    if (pr.formNo === 'Drafted' || pr.status === 'Drafted') {
      pr.status = 'Drafted';
      pr.formNo = 'Drafted';
      pr.assignedOfficer = '';
      pr.assignedBy = '';
      pr.assignedOfficerDate = '';
      pr.sapStatus = 'Blank';
      pr.docNum = '';
      pr.postedDt = '';
    }
  });
  const isDraftPr = (prCode) => {
    const pr = prByCode.get(prCode);
    return Boolean(pr && (pr.status === 'Drafted' || pr.formNo === 'Drafted'));
  };
  const fallbackPr = data.prs.find((p) => p.status === 'Approved' && p.formNo !== 'Drafted') || data.prs.find((p) => p.status !== 'Drafted' && p.formNo !== 'Drafted');
  if (fallbackPr) {
    data.pqs.forEach((q) => {
      if (q.source && isDraftPr(q.source)) {
        q.source = fallbackPr.code;
        (q.items || []).forEach((it) => {
          if (it.source && isDraftPr(it.source)) it.source = fallbackPr.code;
        });
      }
    });
    data.pas.forEach((pa) => {
      if (pa.prSource && isDraftPr(pa.prSource)) {
        pa.prSource = fallbackPr.code;
        (pa.summaryItems || []).forEach((it) => {
          if (it.source && isDraftPr(it.source)) it.source = fallbackPr.code;
        });
      }
    });
    data.pos.forEach((po) => {
      if (po.prSource && isDraftPr(po.prSource)) {
        po.prSource = fallbackPr.code;
        (po.items || []).forEach((it) => {
          if (it.source && isDraftPr(it.source)) it.source = fallbackPr.code;
        });
      }
    });
  }

  // 1. Ensure any non-draft PR that has a PA or PO is Approved and has an assignedOfficer
  const ensurePrReady = (prCode) => {
    if (!prCode || prCode === 'Direct') return null;
    const pr = prByCode.get(prCode);
    if (!pr || pr.status === 'Drafted' || pr.formNo === 'Drafted') return null;
    if (pr.status !== 'Approved' && pr.status !== 'Closed') {
      pr.status = 'Approved';
    }
    if (!pr.assignedOfficer) {
      pr.assignedOfficer = PROCUREMENT_OFFICERS[0];
      pr.assignedBy = pr.assignedBy || PRO_MANAGERS[0].name;
      pr.assignedOfficerDate = pr.assignedOfficerDate || `${pr.requestedDate || '2026-11-10'} 09:35 AM`;
    }
    return pr;
  };

  data.pas.forEach((pa) => ensurePrReady(pa.prSource));
  data.pos.forEach((po) => ensurePrReady(po.prSource));

  let autoPqSeq = 900;
  const nextAutoPqCode = () => {
    while (pqByCode.has(`PQ-${pad6(autoPqSeq)}`)) autoPqSeq += 1;
    const code = `PQ-${pad6(autoPqSeq)}`;
    autoPqSeq += 1;
    return code;
  };

  const makeComparablePq = ({ code, pr, vendor, status, amountDue, createdBy, issuedDate, items, quoteOrder }) => {
    const pqItems = (items && items.length ? items : pr?.items || []).map((it, idx) => ({
      id: `${code}-i${idx + 1}`,
      company: pr?.bu || 'OFL',
      code: it.code || 'FI04000001',
      name: it.name || 'Item',
      description: it.description || it.name || 'Item',
      qty: Number(it.qty || 1),
      uom: it.uom || 'Unit',
      unitPrice: Number(it.unitPrice || 100),
      budgetCode: it.budgetCode || 'IT-CCP01',
      source: pr?.code || 'Direct',
      totalPrice: Number(it.totalPrice || (Number(it.qty || 1) * Number(it.unitPrice || 100))),
    }));
    const computedTotal = amountDue || pqItems.reduce((s, x) => s + Number(x.totalPrice || 0), 0) || 1000;
    const pq = {
      id: code,
      quoteNo: code,
      quoteOrder: quoteOrder || '1st Offer',
      quoteGroupId: `grp-${pr?.code || code}-${vendor.id}`,
      source: pr?.code || 'Direct',
      company: pr?.bu || 'OFL',
      vendorId: vendor.id,
      vendorName: vendor.name,
      vendorType: vendor.type || 'Vendor',
      preVendor: vendor.type === 'Pre Vendor',
      vendorContact: vendor.contact || '',
      phone1: vendor.phone1 || '',
      phone2: vendor.phone2 || '',
      email: vendor.email || '',
      address: vendor.address || '',
      vendorRef: `QTN-${code}`,
      paymentTerms: vendor.paymentTerms || 'Net 30',
      tradeTerms: 'CIF Phnom Penh',
      warranty: vendor.warranty || '1 Year',
      leadTime: vendor.leadTime || '3-5 days',
      specifications: 'Standard OEM Warranty & Delivery Included',
      srv: Boolean(pr?.srv),
      issuedDate: issuedDate || pr?.requestedDate || '2026-11-12',
      requiredDate: pr?.expectedDt || '2026-11-28',
      validUntil: pr?.expectedDt || '2026-12-15',
      subTotal: computedTotal,
      discountPct: 0,
      discountAmt: 0,
      vatPct: 0,
      vatAmt: 0,
      amountDue: computedTotal,
      createdBy: createdBy || pr?.assignedOfficer || PROCUREMENT_OFFICERS[0],
      sourcePr: pr?.code || 'Direct',
      status: status || 'In Progress',
      category: pr?.category || 'IT Infrastructure & Software',
      items: pqItems,
      activities: [
        {
          title: `${createdBy || pr?.assignedOfficer || PROCUREMENT_OFFICERS[0]} Created Quotation`,
          actor: createdBy || pr?.assignedOfficer || PROCUREMENT_OFFICERS[0],
          role: 'Procurement Officer',
          time: `${issuedDate || pr?.requestedDate || '2026-11-12'} 10:30 AM`,
          status: status || 'In Progress',
          comment: 'Quotation submitted for vendor comparison.',
        },
      ],
      attachments: [],
    };
    data.pqs.push(pq);
    pqByCode.set(code, pq);
    return pq;
  };

  // 2. Align PO -> chosenPq & prSource so PO's chosenPq actually belongs to PO's prSource and chosenVendor
  data.pos.forEach((po) => {
    if (!po.prSource || po.prSource === 'Direct') return;
    const pr = prByCode.get(po.prSource);
    const vendor = VENDORS.find((v) => v.name === po.chosenVendor || v.id === po.vendorId) || VENDORS[0];
    let pq = po.chosenPq ? pqByCode.get(po.chosenPq) : null;
    if (pq) {
      // Only re-point if this PQ isn't already bound to a different PR that has its own PA/PO
      const otherBound = data.pas.some((a) => a.prSource === pq.source && a.prSource !== po.prSource && a.chosenPq === pq.quoteNo);
      if (pq.source !== po.prSource && !otherBound) {
        pq.source = po.prSource;
        pq.vendorId = vendor.id;
        pq.vendorName = vendor.name;
        pq.vendorType = vendor.type;
        pq.preVendor = vendor.type === 'Pre Vendor';
        pq.company = po.company || pr?.bu || pq.company;
        if (po.status !== 'Drafted') pq.status = 'Selected';
      } else if (pq.source !== po.prSource) {
        pq = null;
      }
    }
    if (!pq) {
      const existing = data.pqs.find((q) => q.source === po.prSource && q.vendorName === vendor.name && q.status !== 'Voided');
      if (existing) {
        pq = existing;
      } else {
        const code = po.chosenPq && !pqByCode.has(po.chosenPq) ? po.chosenPq : nextAutoPqCode();
        pq = makeComparablePq({
          code,
          pr,
          vendor,
          status: po.status === 'Drafted' ? 'In Progress' : 'Selected',
          amountDue: po.totalPrice || po.paymentDue || pr?.totalAmount,
          createdBy: po.createdBy,
          issuedDate: po.createdDate,
          items: po.items,
        });
      }
      po.chosenPq = pq.quoteNo;
    }
  });

  // 3. Ensure every PA has at least 2 compared vendor quotations in data.pqs for its prSource
  data.pas.forEach((pa) => {
    if (!pa.prSource || pa.prSource === 'Direct') return;
    const pr = prByCode.get(pa.prSource);
    let prPqs = data.pqs.filter((q) => q.source === pa.prSource && q.status !== 'Voided');

    // Ensure at least one PQ matches pa.chosenVendor / pa.chosenPq
    const chosenVendor = VENDORS.find((v) => v.name === pa.chosenVendor) || VENDORS[0];
    let hasChosen = prPqs.some((q) => q.quoteNo === pa.chosenPq || q.vendorName === chosenVendor.name);
    if (!hasChosen) {
      const code = pa.chosenPq && !pqByCode.has(pa.chosenPq) ? pa.chosenPq : nextAutoPqCode();
      const created = makeComparablePq({
        code,
        pr,
        vendor: chosenVendor,
        status: pa.status === 'Approved' ? 'Selected' : 'In Progress',
        amountDue: pa.totalPrice || pr?.totalAmount || 1200,
        createdBy: pa.createdBy,
        issuedDate: pa.createDate,
      });
      pa.chosenPq = created.quoteNo;
      prPqs.push(created);
    }

    // Ensure at least 2 distinct vendors are compared for this PA
    const distinctVendors = new Set(prPqs.map((q) => q.vendorName));
    if (distinctVendors.size < 2) {
      const altVendor = VENDORS.find((v) => !distinctVendors.has(v.name)) || VENDORS[1];
      const baseAmount = Number(prPqs[0]?.amountDue || pa.totalPrice || pr?.totalAmount || 1200);
      const altPq = makeComparablePq({
        code: nextAutoPqCode(),
        pr,
        vendor: altVendor,
        status: pa.status === 'Approved' ? 'Rejected' : 'In Progress',
        amountDue: Math.round(baseAmount * 1.08),
        createdBy: pa.createdBy,
        issuedDate: pa.createDate,
      });
      prPqs.push(altPq);
    }

    // Ensure EACH vendor compared in this PA has at least 2 quotations (1st Offer & 2nd Offer)
    const byVendor = new Map();
    prPqs.forEach((q) => {
      const k = q.vendorName || 'Vendor';
      if (!byVendor.has(k)) byVendor.set(k, []);
      byVendor.get(k).push(q);
    });
    for (const [vName, vQuotes] of byVendor.entries()) {
      if (vQuotes.length >= 2) continue;
      const existing = vQuotes[0];
      const vObj = VENDORS.find((v) => v.name === vName || v.id === existing.vendorId) || VENDORS[0];
      const baseAmount = Number(existing.amountDue || pa.totalPrice || pr?.totalAmount || 1200);
      if (existing.status === 'Selected') {
        // Keep the winning PQ code (which PO/PA may reference) as 2nd Offer, and add a 1st Offer before it
        existing.quoteOrder = '2nd Offer';
        const firstOffer = makeComparablePq({
          code: nextAutoPqCode(),
          pr,
          vendor: vObj,
          quoteOrder: '1st Offer',
          status: 'Rejected',
          amountDue: Math.round(baseAmount * 1.06),
          createdBy: existing.createdBy || pa.createdBy,
          issuedDate: existing.issuedDate || pa.createDate,
          items: existing.items,
        });
        prPqs.push(firstOffer);
      } else {
        existing.quoteOrder = existing.quoteOrder || '1st Offer';
        const secondOffer = makeComparablePq({
          code: nextAutoPqCode(),
          pr,
          vendor: vObj,
          quoteOrder: '2nd Offer',
          status: pa.status === 'Approved' ? 'Rejected' : 'In Progress',
          amountDue: Math.round(baseAmount * 0.94),
          createdBy: existing.createdBy || pa.createdBy,
          issuedDate: existing.issuedDate || pa.createDate,
          items: existing.items,
        });
        prPqs.push(secondOffer);
      }
    }
  });

  // 4. Ensure every PR that has at least 1 quotation (or a PO) has at least 2 distinct vendor quotations
  const pqsByPr = new Map();
  data.pqs.forEach((q) => {
    if (!q.source || q.source === 'Direct' || q.status === 'Voided') return;
    if (!pqsByPr.has(q.source)) pqsByPr.set(q.source, []);
    pqsByPr.get(q.source).push(q);
  });
  for (const [prCode, prPqs] of pqsByPr.entries()) {
    const distinctVendors = new Set(prPqs.map((q) => q.vendorName));
    if (distinctVendors.size < 2) {
      const pr = prByCode.get(prCode);
      const firstQ = prPqs[0];
      const altVendor = VENDORS.find((v) => !distinctVendors.has(v.name)) || VENDORS[1];
      const baseAmount = Number(firstQ?.amountDue || pr?.totalAmount || 1200);
      makeComparablePq({
        code: nextAutoPqCode(),
        pr,
        vendor: altVendor,
        status: firstQ?.status === 'Selected' ? 'Rejected' : 'Pending',
        amountDue: Math.round(baseAmount * 1.08),
        createdBy: firstQ?.createdBy || pr?.assignedOfficer,
        issuedDate: firstQ?.issuedDate || pr?.requestedDate,
        items: firstQ?.items,
      });
    }
  }

  syncAutoClosePRs(data, { usePoTime: true });
  return data;
}

const ISSUED_PO_STATUSES = new Set(['Approved', 'Issued', 'Closed']);

function prAndPoItemMatch(prIt, poIt) {
  if (!prIt || !poIt) return false;
  if (prIt.code && poIt.code && prIt.code === poIt.code) return true;
  return String(prIt.name || '').trim().toLowerCase() === String(poIt.name || '').trim().toLowerCase();
}

/**
 * Reconciles Approved PRs against Issued/Approved POs.
 * Marks PR items closed once issued PO quantities cover requested quantities,
 * and automatically transitions the PR to 'Closed' when all items are fulfilled/closed.
 * Returns an array of newly auto-closed PR records.
 */
export function syncAutoClosePRs(data, { usePoTime = false, time = '', actor = 'System', role = 'Auto-Close' } = {}) {
  const closedPrs = [];
  if (!data || !Array.isArray(data.prs) || !Array.isArray(data.pos)) return closedPrs;

  const issuedPos = data.pos.filter((po) => ISSUED_PO_STATUSES.has(po.status));

  data.prs.forEach((pr) => {
    if (!pr || pr.status !== 'Approved' || !Array.isArray(pr.items) || pr.items.length === 0) return;

    const posForPr = issuedPos.filter(
      (po) => po.prSource === pr.code || (po.items || []).some((oi) => oi.source === pr.code)
    );
    if (posForPr.length === 0 && !pr.items.every((it) => Boolean(it.closed))) return;

    const matchedPoCodes = new Set();
    let latestPoTime = '';

    pr.items.forEach((it) => {
      const requestedQty = Number(it.qty || 0);
      if (requestedQty <= 0) return;

      let issuedQty = 0;
      posForPr.forEach((po) => {
        const matchedItems = (po.items || []).filter(
          (oi) => ((!oi.source && po.prSource === pr.code) || oi.source === pr.code) && prAndPoItemMatch(it, oi)
        );
        if (matchedItems.length > 0) {
          matchedPoCodes.add(po.code);
          if (po.postedDt || po.createdDate) latestPoTime = po.postedDt || `${po.createdDate} 04:00 PM`;
          issuedQty += matchedItems.reduce((s, oi) => s + Number(oi.qty || 0), 0);
        }
      });

      if (!it.closed && issuedQty >= requestedQty) {
        const closeTime = usePoTime ? latestPoTime || `${pr.requestedDate || '2026-11-30'} 04:00 PM` : time;
        it.closed = true;
        it.autoClosedByPO = true;
        it.closedBy = actor;
        if (closeTime) it.closedAt = closeTime;
      }
    });

    const allClosed = pr.items.length > 0 && pr.items.every((it) => Boolean(it.closed));
    if (allClosed && pr.status === 'Approved') {
      const poList = [...matchedPoCodes];
      const closeTime = usePoTime ? latestPoTime || `${pr.requestedDate || '2026-11-30'} 04:00 PM` : time;
      pr.status = 'Closed';
      pr.activities = pr.activities || [];
      pr.activities.push({
        title: 'PR Closed',
        actor,
        role,
        time: closeTime,
        status: 'Closed',
        comment: poList.length
          ? `Automatically closed — requested quantities fulfilled by ${poList.join(', ')}.`
          : 'All items fulfilled or closed; Purchase Requisition closed.',
      });
      closedPrs.push({ pr, poCodes: poList });
    }
  });

  return closedPrs;
}
