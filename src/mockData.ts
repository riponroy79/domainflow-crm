import {
  Lead,
  Account,
  Contact,
  Deal,
  Workflow,
  User,
  Group,
  ActivityLog,
  Backup,
  DomainAsset,
  HostingAsset,
  SEORanking,
  DynamicForm,
  SLA,
  EmailTemplate,
  KeywordPerformance,
  Campaign,
  SMTPConfig,
  Order,
} from "./types";

export const MOCK_FORMS: DynamicForm[] = [
  {
    id: "f1",
    name: "Lead Intake Form",
    description: "Initial form for new leads",
    rows: [
      {
        id: "r1",
        fields: [
          {
            id: "fd1",
            label: "Full Name",
            type: "text",
            required: true,
            characterLimit: 30,
          },
          {
            id: "fd2",
            label: "Email",
            type: "email",
            required: true,
            characterLimit: 30,
          },
        ],
      },
    ],
    isActive: true,
    createdAt: "2024-03-20",
  },
  {
    id: "f2",
    name: "Onboarding Request Form",
    description: "Initial form to start onboarding",
    rows: [
      {
        id: "r3",
        fields: [
          {
            id: "fd4",
            label: "Selected Account",
            type: "account",
            required: true,
          },
          {
            id: "fd5",
            label: "Initial Comment",
            type: "textarea",
            required: false,
            characterLimit: 500,
          },
        ],
      },
    ],
    isActive: true,
    createdAt: "2024-04-20",
  },
  {
    id: "f3",
    name: "Onboarding Step Form",
    description: "Form for assigned group to complete their part of onboarding",
    rows: [
      {
        id: "r4",
        fields: [
          {
            id: "fd6",
            label: "Onboarding Action Comments",
            type: "textarea",
            required: true,
            characterLimit: 1000,
          },
        ],
      },
    ],
    isActive: true,
    createdAt: "2024-04-20",
  },
];

export const MOCK_SLAS: SLA[] = [
  {
    id: "sla1",
    name: "Standard Support",
    type: "Normal",
    responseTime: "24",
    resolutionTime: "72",
    targetResponse: "24h",
    targetResolution: "72h",
    priority: "Medium",
    description: "Default SLA for all clients",
    isActive: true,
  },
  {
    id: "sla2",
    name: "Priority Support",
    type: "Urgent",
    responseTime: "4",
    resolutionTime: "24",
    targetResponse: "4h",
    targetResolution: "24h",
    priority: "High",
    description: "Urgent support for premium clients",
    isActive: true,
  },
];

export const MOCK_LEADS: Lead[] = [
  {
    id: "1",
    name: "John Doe",
    email: "john@example.com",
    company: "TechCorp",
    status: "New",
    source: "Website",
    createdAt: "2024-03-10",
  },
  {
    id: "2",
    name: "Jane Smith",
    email: "jane@design.com",
    company: "DesignStudio",
    status: "Qualified",
    source: "Referral",
    createdAt: "2024-03-12",
  },
  {
    id: "3",
    name: "Mike Johnson",
    email: "mike@build.it",
    company: "BuildIt",
    status: "Contacted",
    source: "LinkedIn",
    createdAt: "2024-03-14",
  },
  {
    id: "4",
    name: "Emily Davis",
    email: "emily@tech.com",
    company: "TechSolutions",
    status: "New",
    source: "Website",
    createdAt: "2024-03-15",
  },
  {
    id: "5",
    name: "Chris Wilson",
    email: "chris@agency.com",
    company: "CreativeAgency",
    status: "Qualified",
    source: "Referral",
    createdAt: "2024-03-16",
  },
];

export const MOCK_ACCOUNTS: Account[] = [
  {
    id: "c1",
    accountId: "ACC-202403-001",
    name: "Global Logistics",
    services: ["Domain", "Hosting"],
    totalSpent: 1200,
    lastContacted: "2024-03-01",
    status: "Active",
  },
  {
    id: "c2",
    accountId: "ACC-202403-002",
    name: "Local Biz",
    services: ["SEO"],
    totalSpent: 500,
    lastContacted: "2024-03-05",
    status: "Active",
  },
  {
    id: "c3",
    accountId: "ACC-202403-003",
    name: "HealthPlus",
    services: ["Domain", "Hosting", "SEO"],
    totalSpent: 2500,
    lastContacted: "2024-03-10",
    status: "Active",
  },
  {
    id: "c4",
    accountId: "ACC-202403-004",
    name: "RetailStore",
    services: ["Domain"],
    totalSpent: 200,
    lastContacted: "2024-03-12",
    status: "Pending",
  },
  {
    id: "c5",
    accountId: "ACC-202403-005",
    name: "Creative Studio",
    services: ["SEO", "Hosting"],
    totalSpent: 3000,
    lastContacted: "2024-03-15",
    status: "Active",
  },
  {
    id: "c6",
    accountId: "ACC-202403-006",
    name: "NextGen Soft",
    services: ["Domain", "SEO"],
    totalSpent: 1800,
    lastContacted: "2024-03-22",
    status: "Active",
  },
];

export const MOCK_CONTACTS: Contact[] = [
  {
    id: "cnt1",
    accountId: "c1",
    firstName: "Alice",
    lastName: "Brown",
    officePhone: "123-456-7890",
    mobile: "098-765-4321",
    email: "alice@global.com",
    jobTitle: "Manager",
    fax: "111-222-3333",
    address: "123 Global Way",
    description: "Main point of contact",
  },
  {
    id: "cnt2",
    accountId: "c2",
    firstName: "Bob",
    lastName: "Jones",
    officePhone: "234-567-8901",
    mobile: "234-567-8901",
    email: "bob@localbiz.com",
    jobTitle: "Owner",
    fax: "",
    address: "456 Local Street",
    description: "Decision maker",
  },
  {
    id: "cnt3",
    accountId: "c3",
    firstName: "Carol",
    lastName: "White",
    officePhone: "345-678-9012",
    mobile: "345-678-9012",
    email: "carol@healthplus.org",
    jobTitle: "Director",
    fax: "",
    address: "789 Health Ave",
    description: "Director of HealthPlus",
  },
  {
    id: "cnt4",
    accountId: "c5",
    firstName: "Dave",
    lastName: "Smith",
    officePhone: "456-789-0123",
    mobile: "456-789-0123",
    email: "dave@creative.studio",
    jobTitle: "Designer",
    fax: "",
    address: "101 Creative Blvd",
    description: "Lead Designer",
  },
];

export const MOCK_DEALS: Deal[] = [
  {
    id: "d1",
    title: "Enterprise Hosting Setup",
    value: 5000,
    stage: "Proposal",
    leadId: "2",
    createdAt: "2024-03-15",
  },
  {
    id: "d2",
    title: "SEO Audit & Strategy",
    value: 1500,
    stage: "Negotiation",
    leadId: "3",
    createdAt: "2024-03-16",
  },
  {
    id: "d3",
    title: "Domain Portfolio Management",
    value: 800,
    stage: "Closed Won",
    leadId: "1",
    createdAt: "2024-03-17",
  },
  {
    id: "d4",
    title: "Web Development",
    value: 3000,
    stage: "Proposal",
    leadId: "4",
    createdAt: "2024-03-18",
  },
  {
    id: "d5",
    title: "Content Marketing",
    value: 1200,
    stage: "Negotiation",
    leadId: "5",
    createdAt: "2024-03-19",
  },
];

export const MOCK_WORKFLOWS: Workflow[] = [
  {
    id: "w1",
    name: "New Lead Welcome",
    trigger: "NewLead",
    isActive: true,
    version: 1,
    isDraft: false,
    canonicalId: "w1",
    nodes: [
      {
        id: "a1",
        type: "Email",
        position: { x: 250, y: 0 },
        data: { label: "Initial Welcome", description: "Sends the initial welcome email to the new lead.", stepConfig: { type: "Email", config: { to: "", subject: "Welcome Email", body: "" } } },
      },
      {
        id: "a2",
        type: "Wait",
        position: { x: 250, y: 150 },
        data: { label: "Wait Period", description: "Wait for 2 days before follow up.", stepConfig: { type: "Wait", config: { durationMinutes: 2880 } } },
      },
      {
        id: "a3",
        type: "Task",
        position: { x: 250, y: 300 },
        data: { label: "Follow-up Task", description: "Create a task for the sales team to call the lead.", stepConfig: { type: "Task", config: { title: "Follow up call", priority: "High" } } },
      },
    ],
    edges: [
      { id: "e1", source: "a1", target: "a2" },
      { id: "e2", source: "a2", target: "a3" },
    ],
  },
  {
    id: "w2",
    name: "Ticket Creation and Assignment",
    trigger: "Manual",
    isActive: true,
    version: 1,
    isDraft: false,
    canonicalId: "w2",
    nodes: [
      {
        id: "a4",
        type: "AssignTo",
        position: { x: 250, y: 0 },
        data: { label: "Route to SEO", description: "Assign the request to the SEO Team group.", stepConfig: { type: "AssignTo", config: { userId: "group_g2" } } },
      },
      {
        id: "a5",
        type: "Condition",
        position: { x: 250, y: 150 },
        data: { label: "High Value?", description: "Check if the deal value is high.", stepConfig: { type: "Condition", config: { logicalOperator: "AND", rules: [] } } },
      },
      {
        id: "a6",
        type: "Task",
        position: { x: 100, y: 300 },
        data: { label: "Priority Notification", description: "Notify manager for high value requests.", stepConfig: { type: "Task", config: { title: "Send Notification", priority: "High" } } },
      },
      {
        id: "a7",
        type: "StatusUpdate",
        position: { x: 400, y: 300 },
        data: { label: "Mark In Progress", description: "Update lead status to 'In Progress'.", stepConfig: { type: "StatusUpdate", config: { entityType: "Lead", newStatus: "In Progress" } } },
      },
    ],
    edges: [
      { id: "e3", source: "a4", target: "a5" },
      { id: "e4", source: "a5", sourceHandle: "yes", target: "a6" },
      { id: "e5", source: "a5", sourceHandle: "no", target: "a7" },
    ],
  },
  {
    id: "w3",
    name: "On Boarding",
    trigger: "Manual",
    formId: "f2",
    isActive: true,
    version: 1,
    isDraft: false,
    canonicalId: "w3",
    nodes: [
      {
        id: "ob_1",
        type: "StatusUpdate",
        position: { x: 250, y: 0 },
        data: { label: "Set Pending", description: "Initialize account status to Pending.", stepConfig: { type: "StatusUpdate", config: { entityType: "Account", newStatus: "Pending" } } },
      },
      {
        id: "ob_2",
        type: "AssignTo",
        position: { x: 250, y: 150 },
        data: { label: "Assign Rep", description: "Assign to the Onboarding Team.", stepConfig: { type: "AssignTo", config: { userId: "group_g3" } } },
      },
      {
        id: "ob_3",
        type: "RequestReview",
        position: { x: 250, y: 300 },
        data: { label: "Expert Review", description: "Require a manager to review the onboarding details.", stepConfig: { type: "RequestReview", config: { routedTo: "Immediate Manager", instructions: "Please review and add onboarding comments" } } },
      },
      {
        id: "ob_4",
        type: "StatusUpdate",
        position: { x: 250, y: 450 },
        data: { label: "Finalize Account", description: "Activate the account.", stepConfig: { type: "StatusUpdate", config: { entityType: "Account", newStatus: "Completed" } } },
      },
    ],
    edges: [
      { id: "e6", source: "ob_1", target: "ob_2" },
      { id: "e7", source: "ob_2", target: "ob_3" },
      { id: "e8", source: "ob_3", target: "ob_4" },
    ],
  },
  {
    id: "w4",
    name: "Weekly Report Automation",
    trigger: "Manual",
    isActive: true,
    version: 1,
    isDraft: false,
    canonicalId: "w4",
    nodes: [
      { id: "w4_1", type: "Email", position: { x: 250, y: 0 }, data: { label: "Send Report", stepConfig: { type: "Email", config: { to: "", subject: "Weekly Report", body: "" } } } },
    ],
    edges: [],
  },
  {
    id: "w5",
    name: "Advanced Support Onboarding",
    trigger: "Manual",
    formId: "f2",
    isActive: true,
    version: 1,
    isDraft: false,
    canonicalId: "w5",
    nodes: [
      {
        id: "n1",
        type: "AssignTo",
        position: { x: 400, y: 0 },
        data: { label: "To Onboarding", stepConfig: { type: "AssignTo", config: { userId: "group_g3" } } },
      },
      {
        id: "n2",
        type: "RequestReview",
        position: { x: 400, y: 150 },
        data: { label: "Onboarding Review", stepConfig: { type: "RequestReview", config: { routedTo: "Initiating User", instructions: "Please add basic onboarding info." } } }
      },
      {
        id: "n3",
        type: "AssignTo",
        position: { x: 250, y: 300 },
        data: { label: "To Tech Team", stepConfig: { type: "AssignTo", config: { userId: "group_g4" } } },
      },
      {
        id: "n4",
        type: "RequestReview",
        position: { x: 250, y: 450 },
        data: { label: "Tech Review", stepConfig: { type: "RequestReview", config: { routedTo: "Initiating User", instructions: "Please setup technical environments." } } }
      },
      {
        id: "n5",
        type: "AssignTo",
        position: { x: 100, y: 600 },
        data: { label: "To QC Team", stepConfig: { type: "AssignTo", config: { userId: "group_g5" } } },
      },
      {
        id: "n6",
        type: "RequestReview",
        position: { x: 100, y: 750 },
        data: { label: "QC Review", stepConfig: { type: "RequestReview", config: { routedTo: "Initiating User", instructions: "Please QC the work." } } }
      },
      {
        id: "n7",
        type: "StatusUpdate",
        position: { x: 100, y: 900 },
        data: { label: "Complete", stepConfig: { type: "StatusUpdate", config: { entityType: "Account", newStatus: "Completed" } } }
      }
    ],
    edges: [
      { id: "e1_w5", source: "n1", target: "n2" },
      { id: "e2_w5", source: "n2", sourceHandle: "approve", target: "n3" },
      { id: "e3_w5", source: "n2", sourceHandle: "sendBack", target: "n1" },
      
      { id: "e4_w5", source: "n3", target: "n4" },
      { id: "e5_w5", source: "n4", sourceHandle: "approve", target: "n5" },
      { id: "e6_w5", source: "n4", sourceHandle: "sendBack", target: "n3" },

      { id: "e7_w5", source: "n5", target: "n6" },
      { id: "e8_w5", source: "n6", sourceHandle: "approve", target: "n7" },
      { id: "e9_w5", source: "n6", sourceHandle: "sendBack", target: "n5" },
    ]
  },
];

export const MOCK_USERS: User[] = [
  {
    id: "u1",
    name: "John Admin",
    email: "ripan@promoteukltd.com",
    status: "Active",
    role: "Admin",
    groupId: "g1",
    password: "password123",
  },
  {
    id: "u2",
    name: "Sarah SEO",
    email: "sarah@domainflow.com",
    status: "Active",
    role: "SEO",
    groupId: "g2",
    password: "password123",
  },
  {
    id: "u3",
    name: "Super Admin",
    email: "admin@example.com",
    status: "Active",
    role: "Admin",
    groupId: "g1",
    password: "admin123",
  },
  {
    id: "u4",
    name: "Onboarding Rep",
    email: "onboarding@example.com",
    status: "Active",
    role: "User",
    groupId: "g3",
    password: "password123",
  },
];

export const MOCK_GROUPS: Group[] = [
  {
    id: "g1",
    name: "Administrators",
    role: "Admin",
    permissions: ["Admin", "SEO", "Hosting", "Billing"],
  },
  { id: "g2", name: "SEO Team", role: "SEO", permissions: ["SEO"] },
  {
    id: "g3",
    name: "Onboarding Team",
    role: "SEO",
    permissions: ["SEO", "Billing"],
  },
  { id: "g4", name: "Technical Team", role: "User", permissions: ["Hosting"] },
  { id: "g5", name: "QC Team", role: "User", permissions: ["Admin"] },
];

export const MOCK_LOGS: ActivityLog[] = [
  {
    id: "l1",
    timestamp: "2024-03-20T10:30:00Z",
    date: "2024-03-20 10:30",
    user: "John Admin",
    action: "Edit Client",
    details: "Updated Alice Brown services",
  },
  {
    id: "l2",
    timestamp: "2024-03-20T11:15:00Z",
    date: "2024-03-20 11:15",
    user: "Sarah SEO",
    action: "Update SEO",
    details: "Added keywords for Local Biz",
  },
];

export const MOCK_BACKUPS: Backup[] = [
  {
    id: "b1",
    timestamp: "2024-03-19T02:00:00Z",
    date: "2024-03-19 02:00",
    size: "45MB",
    status: "Completed",
    type: "Auto",
  },
  {
    id: "b2",
    timestamp: "2024-03-18T02:00:00Z",
    date: "2024-03-18 02:00",
    size: "44MB",
    status: "Completed",
    type: "Auto",
  },
];

export const MOCK_DOMAINS: DomainAsset[] = [
  {
    id: "dm1",
    accountId: "c1",
    domain: "globallogistics.com",
    registrar: "GoDaddy",
    expiryDate: "2025-05-10",
    status: "Active",
  },
  {
    id: "dm2",
    accountId: "c3",
    domain: "healthplus.org",
    registrar: "Namecheap",
    expiryDate: "2025-08-22",
    status: "Active",
  },
  {
    id: "dm3",
    accountId: "c4",
    domain: "retailstore.net",
    registrar: "Hover",
    expiryDate: "2024-11-15",
    status: "Pending",
  },
  {
    id: "dm4",
    accountId: "c6",
    domain: "nextgensoft.com",
    registrar: "Google Domains",
    expiryDate: "2026-02-05",
    status: "Active",
  },
];

export const MOCK_HOSTING: HostingAsset[] = [
  {
    id: "h1",
    accountId: "c1",
    domain: "globallogistics.com",
    server: "srv-01",
    plan: "Pro",
    type: "Server",
    host: "192.168.1.1",
    user: "ftp_user",
    pass: "ftp_pass",
    status: "Active",
  },
  {
    id: "h2",
    accountId: "c3",
    domain: "healthplus.org",
    server: "srv-02",
    plan: "Enterprise",
    type: "Vps",
    host: "192.168.1.2",
    user: "root",
    pass: "secure_pass",
    status: "Active",
  },
  {
    id: "h3",
    accountId: "c5",
    domain: "creative.studio",
    server: "srv-03",
    plan: "Basic",
    type: "Shared",
    host: "192.168.1.3",
    user: "webadmin",
    pass: "p@ssword",
    status: "Active",
  },
];

export const MOCK_EMAIL_TEMPLATES: EmailTemplate[] = [
  {
    id: "1",
    name: "Welcome Email",
    subject: "Welcome to our platform!",
    body: "Hi {{name}},\n\nWelcome to our platform! We are glad to have you.",
    isActive: true,
  },
  {
    id: "2",
    name: "Follow-up",
    subject: "Checking in",
    body: "Hi {{name}},\n\nJust checking in to see if you have any questions.",
    isActive: true,
  },
  {
    id: "3",
    name: "Client Onboarding",
    subject: "Welcome to DomainFlow CRM!",
    body: "Hi {{name}},\n\nWelcome to DomainFlow CRM! We are excited to have {{company}} on board.\n\nBest regards,\nThe Team",
    isActive: true,
  },
];

export const MOCK_CAMPAIGNS: Campaign[] = [
  {
    id: "camp_1",
    name: "Q1 Outreach",
    subject: "Special offer for you",
    status: "Ready",
    sentCount: 0,
    openRate: 0,
    createdAt: new Date().toLocaleDateString(),
    mailerId: "smtp_1",
    sentTo: 100,
    accountStatusFilter: "All",
  },
];

export const MOCK_TICKETS: import('./types').Ticket[] = [
  {
    id: "t1",
    subject: "Website not loading on mobile",
    description: "The homepage doesn't load on iOS Safari.",
    status: "Open",
    priority: "High",
    accountId: "c1",
    department: "Support",
    createdAt: "2024-03-24T10:00:00Z",
    updatedAt: "2024-03-24T10:00:00Z"
  },
  {
    id: "t2",
    subject: "Need new email account",
    description: "Please create a new email for john@global.com",
    status: "Resolved",
    priority: "Medium",
    accountId: "c1",
    department: "IT",
    createdAt: "2024-03-20T14:30:00Z",
    updatedAt: "2024-03-21T09:00:00Z",
    resolvedAt: "2024-03-21T09:00:00Z"
  }
];

export const MOCK_TICKET_MESSAGES: import('./types').TicketMessage[] = [
  {
    id: "tm1",
    ticketId: "t1",
    senderId: "c1",
    senderName: "Client",
    message: "It just shows a blank white screen.",
    createdAt: "2024-03-24T10:05:00Z"
  }
];

export const MOCK_SMTP: SMTPConfig[] = [
  {
    id: "smtp_1",
    name: "Default Mailer",
    host: "smtp.example.com",
    port: 587,
    user: "user@example.com",
    pass: "password",
    fromEmail: "noreply@example.com",
    fromName: "DomainFlow",
    encryption: "Auto",
  },
];

export const MOCK_SEO: SEORanking[] = [
  {
    id: "s1",
    accountId: "c2",
    domain: "localbiz.com",
    keyword: "local seo services",
    position: 3,
    previousPosition: 4,
    change: 1,
    tool: "Proxy",
    updatedAt: "2024-03-20T10:00:00Z",
    location: "United Kingdom",
  },
  {
    id: "s2",
    accountId: "c3",
    domain: "healthplus.org",
    keyword: "health advice online",
    position: 1,
    previousPosition: 2,
    change: 1,
    tool: "Proxy",
    updatedAt: "2024-03-22T08:00:00Z",
    location: "United States",
  },
  {
    id: "s3",
    accountId: "c5",
    domain: "creative.studio",
    keyword: "best design studio",
    position: 5,
    previousPosition: 8,
    change: 3,
    tool: "Proxy",
    updatedAt: "2024-03-25T11:00:00Z",
    location: "United Kingdom",
  },
  {
    id: "s4",
    accountId: "c6",
    domain: "nextgensoft.com",
    keyword: "enterprise software solutions",
    position: 11,
    previousPosition: 10,
    change: -1,
    tool: "Proxy",
    updatedAt: "2024-03-25T12:00:00Z",
    location: "Global",
  },
];

export const MOCK_KEYWORD_PERFORMANCE: KeywordPerformance[] = [
  {
    id: "kp1",
    accountId: "c2",
    keyword: "seo services london",
    searchVolume: 1200,
    cpc: 4.5,
    status: "Targeted",
    clicks: 100,
    impressions: 1000,
    avgPosition: 3.2,
  },
  {
    id: "kp2",
    accountId: "c2",
    keyword: "local business marketing",
    searchVolume: 800,
    cpc: 2.1,
    status: "Opportunity",
    clicks: 50,
    impressions: 800,
    avgPosition: 8.5,
  },
  {
    id: "kp3",
    accountId: "c2",
    keyword: "best seo agency devon",
    searchVolume: 150,
    cpc: 1.2,
    status: "Opportunity",
    clicks: 10,
    impressions: 150,
    avgPosition: 12.1,
  },
  {
    id: "kp4",
    accountId: "c3",
    keyword: "online health tips",
    searchVolume: 2500,
    cpc: 3.2,
    status: "Targeted",
    clicks: 350,
    impressions: 4000,
    avgPosition: 1.8,
  },
  {
    id: "kp5",
    accountId: "c5",
    keyword: "creative agency pricing",
    searchVolume: 500,
    cpc: 5.0,
    status: "Opportunity",
    clicks: 40,
    impressions: 400,
    avgPosition: 6.0,
  },
];

export const REVENUE_DATA = [
  {
    name: "Jan",
    revenue: 4000,
    domain: 2000,
    hosting: 1200,
    seo: 800,
    leads: 45,
  },
  {
    name: "Feb",
    revenue: 3000,
    domain: 1500,
    hosting: 1000,
    seo: 500,
    leads: 38,
  },
  {
    name: "Mar",
    revenue: 5000,
    domain: 2200,
    hosting: 1800,
    seo: 1000,
    leads: 62,
  },
  {
    name: "Apr",
    revenue: 4500,
    domain: 2000,
    hosting: 1500,
    seo: 1000,
    leads: 55,
  },
  {
    name: "May",
    revenue: 6000,
    domain: 2800,
    hosting: 2000,
    seo: 1200,
    leads: 78,
  },
  {
    name: "Jun",
    revenue: 5500,
    domain: 2500,
    hosting: 1800,
    seo: 1200,
    leads: 70,
  },
];

export const FUNNEL_DATA = [
  { name: "Total Leads", value: 1200, fill: "#4f46e5", percentage: "100%" },
  { name: "Contacted", value: 850, fill: "#6366f1", percentage: "70.8%" },
  { name: "Qualified", value: 420, fill: "#818cf8", percentage: "35.0%" },
  { name: "Proposal", value: 180, fill: "#a5b4fc", percentage: "15.0%" },
  { name: "Closed Won", value: 92, fill: "#c7d2fe", percentage: "7.6%" },
];

export const MOCK_ORDERS: Order[] = [
  {
    id: "o1",
    accountId: "c1",
    orderType: "New Order",
    orderValue: 1200,
    workflowId: "w3",
    comment: "Initial logistics onboarding",
    createdAt: "2024-03-20T10:00:00Z",
    orderDate: "2024-03-20",
    renewalDate: "2025-03-20",
    services: ["Domain", "Hosting"]
  },
  {
    id: "o2",
    accountId: "c2",
    orderType: "Renewal Order",
    orderValue: 500,
    workflowId: "w4",
    comment: "Annual SEO renewal",
    createdAt: "2024-03-22T14:00:00Z",
    orderDate: "2024-03-22",
    renewalDate: "2025-03-22",
    services: ["SEO"]
  }
];

export const MOCK_CALENDAR_EVENTS: any[] = [
  {
    id: "event_1",
    title: "Onboarding & CRM Technical Setup",
    description: "Deep dive into CRM integration steps with technical staff and test data syncing workflows.",
    type: "Technical Session",
    startDate: "2026-05-20T10:00",
    endDate: "2026-05-20T11:30",
    ticketId: "t1",
    accountId: "c1",
    contactId: "con1",
    colleagueIds: ["admin-user-id"],
    location: "https://zoom.us/j/9876543210",
    createdAt: "2026-05-18T12:00:00Z",
    updatedAt: "2026-05-18T12:00:00Z"
  },
  {
    id: "event_2",
    title: "SEO Campaign Launch Review",
    description: "Review primary keyword mapping documentations, target landing pages, and backlinks roadmap.",
    type: "Meeting",
    startDate: "2026-05-21T14:00",
    endDate: "2026-05-21T15:30",
    accountId: "c2",
    colleagueIds: ["admin-user-id"],
    location: "Meeting Room Alpha / Google Meet",
    createdAt: "2026-05-19T09:00:00Z",
    updatedAt: "2026-05-19T09:00:00Z"
  },
  {
    id: "event_3",
    title: "Weekly Hosting Migration Status",
    description: "Weekly check-in on the server migrations for hosting clients. Synchronize timelines with the DevOps team.",
    type: "Internal",
    startDate: "2026-05-19T09:00",
    endDate: "2026-05-19T10:00",
    colleagueIds: ["admin-user-id"],
    location: "Teams Meeting",
    createdAt: "2026-05-18T08:00:00Z",
    updatedAt: "2026-05-18T08:00:00Z"
  }
];
