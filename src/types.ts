export interface DashboardConfig {
  showRevenue: boolean;
  showLeads: boolean;
  showDomainSales: boolean;
  showHosting: boolean;
  showRevenueChart: boolean;
  showRecentDeals: boolean;
  showPendingComms: boolean;
  showWorkflowDevs: boolean;
  trackWorkflowDevsStatus: {
    pending: boolean;
    completed: boolean;
    inProgress: boolean;
  };
  showWorkflowInbox: boolean;
  trackWorkflowInboxStatus: {
    pending: boolean;
    completed: boolean;
    inProgress: boolean;
  };
  showAccountList: boolean;
  trackAccountStatus: {
    active: boolean;
    inactive: boolean;
    suspended: boolean;
    pending: boolean;
  };
}

export type LeadStatus = string;
export type DealStage = string;

export interface LeadSettings {
  statuses: string[];
  sources: string[];
}
export type ServiceType = string;

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company: string;
  status: LeadStatus;
  source: string;
  createdAt: string;
  comments?: DealComment[];
  activities?: DealActivity[];
  aiScore?: number;
  scoringReason?: string;
  engagementData?: {
    lastEmailOpened?: string;
    websiteVisits?: number;
    replies?: number;
  };
}

export interface Account {
  id: string;
  accountId: string;
  name: string;
  services: ServiceType[];
  totalSpent: number;
  lastContacted: string;
  status: string;
  contactEmail?: string;
  salesPersonId?: string;
}

export interface Contact {
  id: string;
  accountId: string;
  firstName: string;
  lastName: string;
  officePhone: string;
  mobile: string;
  email: string;
  jobTitle: string;
  fax?: string;
  address: string;
  description: string;
  isPrimary?: boolean;
}

export interface DealActivity {
  id: string;
  action: string;
  user: string;
  timestamp: string;
}

export interface DealComment {
  id: string;
  text: string;
  user: string;
  timestamp: string;
}

export interface Deal {
  id: string;
  title: string;
  value: number;
  stage: DealStage;
  leadId: string;
  accountId?: string;
  salesPersonId?: string;
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string;
  companyName?: string;
  createdAt: string;
  activities?: DealActivity[];
  comments?: DealComment[];
  isConverted?: boolean;
  status?: 'Ongoing' | 'Converted' | 'Lost';
  lostReason?: string;
  lostAt?: string;
}

export type TaskPriority = 'High' | 'Medium' | 'Low';

export interface ConditionRule {
  field: string;
  operator: 'equals' | 'not_equals' | 'contains' | 'not_contains' | 'greater_than' | 'less_than';
  value: string;
}

export interface ConditionConfig {
  logicalOperator: 'AND' | 'OR';
  rules: ConditionRule[];
}

export interface EmailStepConfig {
  to: string;
  subject: string;
  body: string;
}

export interface TaskStepConfig {
  title: string;
  description?: string;
  priority: TaskPriority;
  dueDateOffsetDays?: number;
}

export interface WaitStepConfig {
  durationMinutes: number;
}

export interface StatusUpdateStepConfig {
  entityType: 'Lead' | 'Deal' | 'Account';
  newStatus: string;
}

export interface AssignSLAStepConfig {
  slaId: string;
}

export interface AssignToStepConfig {
  userId: string;
}

export interface UserInteractionStepConfig {
  message: string;
  options: string[];
}

export interface FormStepConfig {
  formId: string;
}

export interface RequestReviewStepConfig {
  routedTo: string;
  instructions?: string;
}

export type WorkflowStepType = 
  | 'Email' 
  | 'Task' 
  | 'Wait' 
  | 'StatusUpdate' 
  | 'AssignSLA' 
  | 'AssignTo' 
  | 'Condition' 
  | 'UserInteraction' 
  | 'Form'
  | 'RequestReview';

export type WorkflowStepConfig =
  | { type: 'Email'; config: EmailStepConfig }
  | { type: 'Task'; config: TaskStepConfig }
  | { type: 'Wait'; config: WaitStepConfig }
  | { type: 'StatusUpdate'; config: StatusUpdateStepConfig }
  | { type: 'AssignSLA'; config: AssignSLAStepConfig }
  | { type: 'AssignTo'; config: AssignToStepConfig }
  | { type: 'Condition'; config: ConditionConfig }
  | { type: 'UserInteraction'; config: UserInteractionStepConfig }
  | { type: 'Form'; config: FormStepConfig }
  | { type: 'RequestReview'; config: RequestReviewStepConfig };

export type WorkflowNode = {
  id: string;
  type?: string;
  position: { x: number; y: number };
  data: {
    label: string;
    description?: string;
    stepConfig: WorkflowStepConfig;
    executionLimits?: {
      maxLoopCount: number;
    };
  };
};

export type WorkflowEdge = {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string | null;
  targetHandle?: string | null;
  label?: string;
};

// Kept for backward compatibility parsing later 
export interface OldWorkflowStep {
  id: string;
  type: WorkflowStepType;
  config: any;
  priority?: TaskPriority;
  formId?: string;
  yesActions?: OldWorkflowStep[];
  noActions?: OldWorkflowStep[];
}

export interface Workflow {
  id: string;
  name: string;
  alias?: string;
  trigger: 'NewLead' | 'DealStageChange' | 'Manual' | 'FormSubmission';
  isActive: boolean;
  formId?: string;
  slaId?: string;
  // Versioning
  version: number;
  isDraft: boolean;
  canonicalId: string;
  publishedAt?: string;
  
  // Normalized graph structure
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];

  // Deprecated flat array steps
  steps?: OldWorkflowStep[];
}

export type AccountStatus = 'Active' | 'Inactive' | 'Suspended' | 'Pending';

export type WorkflowAction = OldWorkflowStep;

export interface SecuritySettings {
  twoFactorEnabled: boolean;
  ipWhitelist: string[];
  sessionTimeout: number;
  failedThreshold: number;
  lockoutWindow: number;
  blockedIPs: string[];
}

export interface FormField {
  id: string;
  label: string;
  type: 'text' | 'number' | 'email' | 'select' | 'textarea' | 'checkbox' | 'client' | 'sla' | 'account';
  required: boolean;
  placeholder?: string;
  options?: string[];
  characterLimit?: number;
  slaIds?: string[];
}

export interface FormRow {
  id: string;
  fields: FormField[];
}

export interface DynamicForm {
  id: string;
  name: string;
  alias?: string;
  description?: string;
  isActive?: boolean;
  createdAt?: string;
  rows: FormRow[];
}

export interface SLA {
  id: string;
  name: string;
  alias?: string;
  description?: string;
  isActive?: boolean;
  type: string;
  targetResponse: string;
  targetResolution: string;
  responseTime?: string;
  resolutionTime?: string;
  priority: 'High' | 'Medium' | 'Low';
}

export interface EmailTemplate {
  id: string;
  name: string;
  alias?: string;
  subject: string;
  body: string;
  isActive: boolean;
}

export interface ExecutionStep {
  id: string;
  type: string;
  status: 'pending' | 'running' | 'completed' | 'paused' | 'failed' | 'sent_back';
  description?: string;
  startedAt?: string;
  completedAt?: string;
  comment?: string;
}

export interface WorkflowRequest {
  id: string;
  caseId?: string;
  workflowId: string;
  workflowName: string;
  accountId: string;
  accountName: string;
  status: 'Pending' | 'Completed' | 'In Progress';
  createdAt: string;
  completedAt?: string;
  userId?: string;
  userName?: string;
  priority?: TaskPriority;
  formData?: any;
  metadata?: any;
  currentStepIndex?: number;
  currentNodeId?: string;
  executionSteps?: ExecutionStep[];
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  date?: string;
  user: string;
  action: string;
  entityType?: string;
  entityId?: string;
  details?: string;
}

export interface Backup {
  id: string;
  timestamp: string;
  date?: string;
  size: string;
  status: 'Completed' | 'Failed';
  type: 'Auto' | 'Manual';
}

export interface DomainAsset {
  id: string;
  accountId: string;
  domain: string;
  registrar: string;
  expiryDate: string;
  status: 'Active' | 'Pending' | 'Expired';
  type?: string;
  remarks?: string;
  vault?: {
    url: string;
    user: string;
    pass: string;
  } | boolean;
  dnsStatus?: string;
}

export interface HostingAsset {
  id: string;
  accountId: string;
  domain: string;
  server: string;
  plan: string;
  status: 'Active' | 'Suspended';
  host?: string;
  user?: string;
  pass?: string;
  type?: string;
}

export interface SEORankingHistory {
  date: string;
  position: number;
}

export interface SERPResult {
  title: string;
  url: string;
  snippet: string;
  position: number;
}

export interface SEORanking {
  id: string;
  accountId: string;
  domain: string;
  keyword: string;
  position: number;
  previousPosition: number;
  updatedAt: string;
  change?: number;
  tool: "Proxy" | "Serper" | "Scrapingdog" | "Dataforseo";
  history?: SEORankingHistory[];
  top100?: SERPResult[];
  location?: string;
}

export interface SEOMapping {
  id: string;
  accountId?: string;
  path: string;
  target: string;
  keywords?: string[];
  areas?: string[];
  separator?: string; // e.g., 'in', 'at', '-'
  createdAt?: string;
}

export interface SEOSettings {
  defaultTool: "Proxy" | "Serper" | "Scrapingdog" | "Dataforseo";
  searchDepth: number; // 1 to 10 pages
  serperApiKey?: string;
  scrapingdogApiKey?: string;
  dataforseoApiLogin?: string;
  dataforseoApiPassword?: string;
  proxyRotation?: string[];
  ukLocalization: boolean; // Hardcoded true in logic, but flag for UI
}

export interface KeywordPerformance {
  id: string;
  accountId?: string;
  keyword: string;
  clicks: number;
  impressions: number;
  avgPosition: number;
  searchVolume?: number;
  competition?: number | string;
  cpc?: number;
  status?: string;
}

export interface AICopywriterContent {
  id: string;
  accountId: string;
  accountName?: string;
  prompt: string;
  content: string;
  createdAt: string;
  generatedText?: string;
  model?: string;
  businessDetails?: string;
  keywords?: string[];
  targetAreas?: string;
  pageNames?: string[] | string;
}

export interface AICopywriterSettings {
  defaultModel: string;
  modelApiKeys?: Record<string, string>;
  pageFormats?: any[];
  copyscapeUsername?: string;
  copyscapeApiKey?: string;
}

export interface HostingServer {
  id: string;
  name: string;
  host: string;
  apiKey?: string;
}

export interface DomainLookupSettings {
  registrarExpiryHours: number;
  registrarBucketRange: number;
  registrarWaitMinutes: number;
  mxRecordsMinutes: number;
  dnsRecordMinutes: number;
  nameserverMinutes: number;
}

export interface BrandingSettings {
  appName: string;
  tagline: string;
  logo: string;
  themeColor: string;
  copyright: string;
  defaultCurrency: string;
  currencySymbol: string;
}

export interface Campaign {
  id: string;
  name: string;
  subject: string;
  status: 'Draft' | 'Sent' | 'Scheduled' | 'Ready';
  sentCount: number;
  openRate: number;
  createdAt: string;
  mailerId?: string;
  sentTo?: number;
  accountStatusFilter?: string;
}

export interface SMTPConfig {
  id?: string;
  name?: string;
  host: string;
  port: number;
  user: string;
  pass: string;
  fromEmail?: string;
  fromName?: string;
  encryption?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Sales' | 'Support' | 'SEO' | 'User';
  status: 'Active' | 'Inactive';
  groupId?: string;
  password?: string;
  avatar?: string;
}

export interface Group {
  id: string;
  name: string;
  role?: 'Admin' | 'Sales' | 'Support' | 'SEO' | 'User';
  permissions: string[];
}

export interface ReportTemplate {
  id: string;
  name: string;
  includeLogo: boolean;
  includeKeywordData: boolean;
  includeKeywordSummary: boolean;
  includeCharts: boolean;
  includeCompanyName: boolean;
  includeDomainName: boolean;
  // Granular Keyword Ranking Fields
  showRankKeyword: boolean;
  showRankLocation: boolean;
  showRankCurrent: boolean;
  showRankChange: boolean;
  showRankLastMonth: boolean;
  showRankURL: boolean;
  customTitle?: string;
  customFooter?: string;
  createdAt: string;
}

export interface ReportScheduler {
  id: string;
  name: string;
  templateId: string;
  frequency: 'Daily' | 'Weekly' | 'Monthly' | 'Quarterly';
  scheduleTime: string; // HH:mm
  scheduleDay?: string; // Day of week or Day of month
  recipientType: 'Primary' | 'All';
  targetAccounts: 'All' | string[]; // 'All' or array of account IDs
  smtpServerId?: string;
  lastRun?: string;
  nextRun?: string;
  isActive: boolean;
}

export interface GeneratedReport {
  id: string;
  accountId: string;
  templateId: string;
  date: string;
  status: 'Draft' | 'Sent';
  smtpServerId?: string;
  fileUrl?: string;
  content?: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'Info' | 'Success' | 'Warning' | 'Error' | 'Task' | 'Deal' | 'Workflow';
  isRead: boolean;
  createdAt: string;
  link?: string;
}

export interface TicketMessage {
  id: string;
  ticketId: string;
  senderId: string; // userId or 'client'
  senderName: string;
  message: string;
  createdAt: string;
  isInternal?: boolean;
  attachments?: string[];
}

export interface PrioritySLA {
  priority: string;
  duration: number; // in hours
  violationColor: string;
  isDefault?: boolean;
}

export interface OrderComment {
  id: string;
  userName: string;
  userEmail: string;
  message: string;
  createdAt: string;
}

export interface OrderHistoryEntry {
  id: string;
  userName: string;
  userEmail: string;
  timestamp: string;
  action: string;
  details: string;
}

export interface Order {
  id: string;
  orderId?: string;
  accountId: string;
  orderType: 'New Order' | 'Renewal Order';
  orderValue: number;
  workflowId?: string;
  comment?: string;
  createdAt: string;
  orderDate: string;
  renewalDate: string;
  services: string[];
  comments?: OrderComment[];
  history?: OrderHistoryEntry[];
  salesPersonId?: string;
}

export interface Ticket {
  id: string;
  subject: string;
  description: string;
  status: 'Open' | 'In Progress' | 'Waiting on Client' | 'Resolved' | 'Closed' | 'On Hold';
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  accountId?: string;
  contactId?: string;
  assigneeId?: string;
  assigneeGroupId?: string;
  userId?: string;
  department?: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  closedAt?: string;
  rcaSummary?: string;
  holdTimeMs?: number;
  lastHoldStartedAt?: string;
}

export interface WorkflowCaseIdSettings {
  prefix: string;
  prefixSeparator: string;
  dateSeparator: string;
  includeYear: boolean;
  includeMonth: boolean;
  includeDate: boolean;
  zeroCount: number;
  nextNumber: number;
}

export interface CalendarEvent {
  id: string;
  sessionId?: string;
  title: string;
  description: string;
  type: 'Technical Session' | 'Meeting' | 'Call' | 'Internal';
  status: 'Upcoming' | 'Completed' | 'Cancelled';
  startDate: string;
  endDate: string;
  ticketId?: string;
  accountId?: string;
  contactId?: string;
  colleagueIds?: string[];
  location?: string;
  createdAt: string;
  updatedAt: string;
}
