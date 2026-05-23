import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, '../data/database.db');

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS settings (
    id TEXT PRIMARY KEY,
    value TEXT
  );

  CREATE TABLE IF NOT EXISTS accounts (
    id TEXT PRIMARY KEY,
    accountId TEXT,
    name TEXT,
    services TEXT,
    totalSpent REAL,
    lastContacted TEXT,
    status TEXT,
    contactEmail TEXT
  );

  CREATE TABLE IF NOT EXISTS leads (
    id TEXT PRIMARY KEY,
    name TEXT,
    email TEXT,
    company TEXT,
    status TEXT,
    source TEXT,
    createdAt TEXT,
    aiScore INTEGER,
    scoringReason TEXT,
    engagementData TEXT
  );

  CREATE TABLE IF NOT EXISTS deals (
    id TEXT PRIMARY KEY,
    title TEXT,
    value REAL,
    stage TEXT,
    leadId TEXT,
    accountId TEXT,
    salesPersonId TEXT,
    contactName TEXT,
    contactEmail TEXT,
    contactPhone TEXT,
    companyName TEXT,
    createdAt TEXT,
    activities TEXT,
    comments TEXT,
    isConverted INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS seo_rankings (
    id TEXT PRIMARY KEY,
    accountId TEXT,
    domain TEXT,
    keyword TEXT,
    position INTEGER,
    previousPosition INTEGER,
    updatedAt TEXT,
    change REAL,
    tool TEXT,
    history TEXT,
    top100 TEXT,
    location TEXT
  );

  CREATE TABLE IF NOT EXISTS seo_mappings (
    id TEXT PRIMARY KEY,
    accountId TEXT,
    path TEXT,
    target TEXT,
    keywords TEXT,
    areas TEXT
  );

  CREATE TABLE IF NOT EXISTS keyword_performance (
    id TEXT PRIMARY KEY,
    accountId TEXT,
    keyword TEXT,
    clicks INTEGER,
    impressions INTEGER,
    avgPosition REAL,
    searchVolume INTEGER,
    competition TEXT,
    cpc REAL,
    status TEXT
  );

  CREATE TABLE IF NOT EXISTS domain_assets (
    id TEXT PRIMARY KEY,
    accountId TEXT,
    domain TEXT,
    registrar TEXT,
    expiryDate TEXT,
    status TEXT,
    type TEXT,
    remarks TEXT,
    vault TEXT,
    dnsStatus TEXT
  );

  CREATE TABLE IF NOT EXISTS hosting_assets (
    id TEXT PRIMARY KEY,
    accountId TEXT,
    domain TEXT,
    server TEXT,
    plan TEXT,
    status TEXT,
    host TEXT,
    user TEXT,
    pass TEXT,
    type TEXT
  );

  CREATE TABLE IF NOT EXISTS activity_logs (
    id TEXT PRIMARY KEY,
    timestamp TEXT,
    date TEXT,
    user TEXT,
    action TEXT,
    entityType TEXT,
    entityId TEXT,
    details TEXT
  );

  CREATE TABLE IF NOT EXISTS workflows (
    id TEXT PRIMARY KEY,
    name TEXT,
    trigger TEXT,
    steps TEXT,
    nodes TEXT,
    edges TEXT,
    isActive INTEGER,
    formId TEXT,
    slaId TEXT
  );

  CREATE TABLE IF NOT EXISTS workflow_requests (
    id TEXT PRIMARY KEY,
    workflowId TEXT,
    workflowName TEXT,
    accountId TEXT,
    accountName TEXT,
    status TEXT,
    createdAt TEXT,
    completedAt TEXT,
    userId TEXT,
    userName TEXT,
    priority TEXT,
    formData TEXT,
    metadata TEXT,
    currentStepIndex INTEGER
  );

  CREATE TABLE IF NOT EXISTS dynamic_forms (
    id TEXT PRIMARY KEY,
    name TEXT,
    alias TEXT,
    description TEXT,
    isActive INTEGER,
    createdAt TEXT,
    rows TEXT
  );

  CREATE TABLE IF NOT EXISTS slas (
    id TEXT PRIMARY KEY,
    name TEXT,
    alias TEXT,
    description TEXT,
    isActive INTEGER,
    type TEXT,
    targetResponse TEXT,
    targetResolution TEXT,
    responseTime TEXT,
    resolutionTime TEXT,
    priority TEXT
  );

  CREATE TABLE IF NOT EXISTS email_templates (
    id TEXT PRIMARY KEY,
    name TEXT,
    alias TEXT,
    subject TEXT,
    body TEXT,
    isActive INTEGER
  );

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT,
    email TEXT,
    role TEXT,
    status TEXT,
    groupId TEXT,
    password TEXT,
    avatar TEXT
  );

  CREATE TABLE IF NOT EXISTS groups (
    id TEXT PRIMARY KEY,
    name TEXT,
    role TEXT,
    permissions TEXT
  );

  CREATE TABLE IF NOT EXISTS report_templates (
    id TEXT PRIMARY KEY,
    name TEXT,
    includeLogo INTEGER,
    includeKeywordData INTEGER,
    includeKeywordSummary INTEGER,
    includeCharts INTEGER,
    includeCompanyName INTEGER,
    includeDomainName INTEGER,
    showRankKeyword INTEGER,
    showRankLocation INTEGER,
    showRankCurrent INTEGER,
    showRankChange INTEGER,
    showRankLastMonth INTEGER,
    showRankURL INTEGER,
    customTitle TEXT,
    customFooter TEXT,
    createdAt TEXT
  );

  CREATE TABLE IF NOT EXISTS report_schedulers (
    id TEXT PRIMARY KEY,
    name TEXT,
    templateId TEXT,
    frequency TEXT,
    scheduleTime TEXT,
    scheduleDay TEXT,
    recipientType TEXT, -- 'primary' or 'all'
    targetAccounts TEXT, -- 'all' or JSON array of IDs
    smtpServerId TEXT,
    lastRun TEXT,
    nextRun TEXT,
    isActive INTEGER
  );

  CREATE TABLE IF NOT EXISTS generated_reports (
    id TEXT PRIMARY KEY,
    accountId TEXT,
    templateId TEXT,
    date TEXT,
    status TEXT,
    smtpServerId TEXT,
    fileUrl TEXT,
    content TEXT
  );

  CREATE TABLE IF NOT EXISTS smtp_configs (
    id TEXT PRIMARY KEY,
    name TEXT,
    host TEXT,
    port INTEGER,
    user TEXT,
    pass TEXT,
    fromEmail TEXT,
    fromName TEXT,
    encryption TEXT
  );

  CREATE TABLE IF NOT EXISTS campaigns (
    id TEXT PRIMARY KEY,
    name TEXT,
    subject TEXT,
    status TEXT,
    sentCount INTEGER,
    openRate REAL,
    createdAt TEXT,
    mailerId TEXT,
    sentTo INTEGER,
    accountStatusFilter TEXT
  );

  CREATE TABLE IF NOT EXISTS backups (
    id TEXT PRIMARY KEY,
    timestamp TEXT,
    date TEXT,
    size TEXT,
    status TEXT,
    type TEXT
  );

  CREATE TABLE IF NOT EXISTS ai_copywriter_history (
    id TEXT PRIMARY KEY,
    accountId TEXT,
    accountName TEXT,
    prompt TEXT,
    content TEXT,
    createdAt TEXT,
    generatedText TEXT,
    model TEXT,
    businessDetails TEXT,
    keywords TEXT,
    targetAreas TEXT,
    pageNames TEXT
  );

  CREATE TABLE IF NOT EXISTS contacts (
    id TEXT PRIMARY KEY,
    accountId TEXT,
    firstName TEXT,
    lastName TEXT,
    officePhone TEXT,
    mobile TEXT,
    email TEXT,
    jobTitle TEXT,
    fax TEXT,
    address TEXT,
    description TEXT,
    isPrimary INTEGER
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    userId TEXT,
    title TEXT,
    message TEXT,
    type TEXT,
    isRead INTEGER DEFAULT 0,
    createdAt TEXT,
    link TEXT
  );

  CREATE TABLE IF NOT EXISTS tickets (
    id TEXT PRIMARY KEY,
    subject TEXT,
    description TEXT,
    status TEXT,
    priority TEXT,
    accountId TEXT,
    contactId TEXT,
    assigneeId TEXT,
    assigneeGroupId TEXT,
    userId TEXT,
    department TEXT,
    createdAt TEXT,
    updatedAt TEXT,
    resolvedAt TEXT,
    closedAt TEXT,
    rcaSummary TEXT,
    holdTimeMs INTEGER,
    lastHoldStartedAt TEXT
  );

  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    accountId TEXT,
    orderType TEXT,
    orderValue REAL,
    workflowId TEXT,
    comment TEXT,
    createdAt TEXT,
    orderDate TEXT,
    renewalDate TEXT,
    services TEXT,
    comments TEXT,
    history TEXT
  );

  CREATE TABLE IF NOT EXISTS ticket_messages (
    id TEXT PRIMARY KEY,
    ticketId TEXT,
    senderId TEXT,
    senderName TEXT,
    message TEXT,
    createdAt TEXT,
    isInternal INTEGER DEFAULT 0,
    attachments TEXT
  );

  CREATE TABLE IF NOT EXISTS calendar_events (
    id TEXT PRIMARY KEY,
    title TEXT,
    description TEXT,
    type TEXT,
    startDate TEXT,
    endDate TEXT,
    ticketId TEXT,
    accountId TEXT,
    contactId TEXT,
    colleagueIds TEXT,
    location TEXT,
    createdAt TEXT,
    updatedAt TEXT
  );
`);

// Add versioning columns to workflows if they don't exist
const workflowColumns = db.prepare("PRAGMA table_info(workflows)").all();
const workflowColumnNames = workflowColumns.map((c: any) => c.name);
if (!workflowColumnNames.includes('version')) db.exec("ALTER TABLE workflows ADD COLUMN version INTEGER DEFAULT 1");
if (!workflowColumnNames.includes('isDraft')) db.exec("ALTER TABLE workflows ADD COLUMN isDraft INTEGER DEFAULT 0");
if (!workflowColumnNames.includes('canonicalId')) db.exec("ALTER TABLE workflows ADD COLUMN canonicalId TEXT");
if (!workflowColumnNames.includes('publishedAt')) db.exec("ALTER TABLE workflows ADD COLUMN publishedAt TEXT");
if (!workflowColumnNames.includes('nodes')) db.exec("ALTER TABLE workflows ADD COLUMN nodes TEXT");
if (!workflowColumnNames.includes('edges')) db.exec("ALTER TABLE workflows ADD COLUMN edges TEXT");

// Update users schema if created before
const userColumns = db.prepare("PRAGMA table_info(users)").all();
const userColumnNames = userColumns.map((c: any) => c.name);
if (!userColumnNames.includes('resetToken')) db.exec("ALTER TABLE users ADD COLUMN resetToken TEXT");
if (!userColumnNames.includes('resetTokenExpiry')) db.exec("ALTER TABLE users ADD COLUMN resetTokenExpiry TEXT");

// Update ticket schema if they was created before
const ticketColumns = db.prepare("PRAGMA table_info(tickets)").all();
const ticketColumnNames = ticketColumns.map((c: any) => c.name);
if (!ticketColumnNames.includes('assigneeGroupId')) db.exec("ALTER TABLE tickets ADD COLUMN assigneeGroupId TEXT");
if (!ticketColumnNames.includes('closedAt')) db.exec("ALTER TABLE tickets ADD COLUMN closedAt TEXT");
if (!ticketColumnNames.includes('rcaSummary')) db.exec("ALTER TABLE tickets ADD COLUMN rcaSummary TEXT");
if (!ticketColumnNames.includes('holdTimeMs')) db.exec("ALTER TABLE tickets ADD COLUMN holdTimeMs INTEGER");
if (!ticketColumnNames.includes('lastHoldStartedAt')) db.exec("ALTER TABLE tickets ADD COLUMN lastHoldStartedAt TEXT");

const ticketMessageColumns = db.prepare("PRAGMA table_info(ticket_messages)").all();
const ticketMessageColumnNames = ticketMessageColumns.map((c: any) => c.name);
if (!ticketMessageColumnNames.includes('attachments')) db.exec("ALTER TABLE ticket_messages ADD COLUMN attachments TEXT");

// Update calendar_events schema if created before
const calendarEventColumns = db.prepare("PRAGMA table_info(calendar_events)").all();
const calendarEventColumnNames = calendarEventColumns.map((c: any) => c.name);
if (!calendarEventColumnNames.includes('status')) db.exec("ALTER TABLE calendar_events ADD COLUMN status TEXT");
if (!calendarEventColumnNames.includes('sessionId')) db.exec("ALTER TABLE calendar_events ADD COLUMN sessionId TEXT");

// Update orders schema if created before
const orderColumns = db.prepare("PRAGMA table_info(orders)").all();
const orderColumnNames = orderColumns.map((c: any) => c.name);
if (!orderColumnNames.includes('comments')) db.exec("ALTER TABLE orders ADD COLUMN comments TEXT");
if (!orderColumnNames.includes('history')) db.exec("ALTER TABLE orders ADD COLUMN history TEXT");
if (!orderColumnNames.includes('orderId')) db.exec("ALTER TABLE orders ADD COLUMN orderId TEXT");
if (!orderColumnNames.includes('salesPersonId')) db.exec("ALTER TABLE orders ADD COLUMN salesPersonId TEXT");

// Update deals schema if created before
const dealColumns = db.prepare("PRAGMA table_info(deals)").all();
const dealColumnNames = dealColumns.map((c: any) => c.name);
if (!dealColumnNames.includes('isConverted')) db.exec("ALTER TABLE deals ADD COLUMN isConverted INTEGER DEFAULT 0");
if (!dealColumnNames.includes('status')) db.exec("ALTER TABLE deals ADD COLUMN status TEXT DEFAULT 'Ongoing'");
if (!dealColumnNames.includes('lostReason')) db.exec("ALTER TABLE deals ADD COLUMN lostReason TEXT");
if (!dealColumnNames.includes('lostAt')) db.exec("ALTER TABLE deals ADD COLUMN lostAt TEXT");

// Add missing columns to seo_rankings if they don't exist
const seoRankingColumns = db.prepare("PRAGMA table_info(seo_rankings)").all();
const seoRankingColumnNames = seoRankingColumns.map((c: any) => c.name);
const columnsToAdd = [
  { name: 'accountId', type: 'TEXT' },
  { name: 'domain', type: 'TEXT' },
  { name: 'keyword', type: 'TEXT' },
  { name: 'position', type: 'INTEGER' },
  { name: 'previousPosition', type: 'INTEGER' },
  { name: 'updatedAt', type: 'TEXT' },
  { name: 'change', type: 'REAL' },
  { name: 'tool', type: 'TEXT' },
  { name: 'history', type: 'TEXT' },
  { name: 'top100', type: 'TEXT' },
  { name: 'location', type: 'TEXT' }
];

columnsToAdd.forEach(col => {
  if (!seoRankingColumnNames.includes(col.name)) {
    db.exec(`ALTER TABLE seo_rankings ADD COLUMN ${col.name} ${col.type}`);
  }
});

// Migration: Move crm_seo_settings to seo_settings if it exists
try {
  const oldSettings = db.prepare("SELECT value FROM settings WHERE id = 'crm_seo_settings'").get() as any;
  if (oldSettings) {
    db.prepare("INSERT OR REPLACE INTO settings (id, value) VALUES ('seo_settings', ?)").run(oldSettings.value);
    db.prepare("DELETE FROM settings WHERE id = 'crm_seo_settings'").run();
  }
} catch (e) {
  console.error("Migration error:", e);
}

export default db;
