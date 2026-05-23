import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import db from "./src/db";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { GoogleGenAI } from "@google/genai";
import { createServer } from "http";
import { Server } from "socket.io";
import * as MOCK from "./src/mockData";
import dotenv from "dotenv";
import crypto from "crypto";

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer);
  const PORT = 3000;

  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);
    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
    });
  });
  const JWT_SECRET = process.env.JWT_SECRET || "supersecretpassword";

  app.use(express.json());

  // Authentication Middleware
  const authenticate = (req: any, res: any, next: any) => {
    // Bypass auth entirely if there are no accounts at all (bootstrap mode)
    const countInfo = db.prepare("SELECT COUNT(*) as count FROM accounts").get() as any;
    if (countInfo && countInfo.count === 0) {
      console.log("Auth Bypass: Bootstrap Mode (no accounts)");
      req.user = { id: 'bootstrap', email: 'bootstrap@system', role: 'Admin' };
      return next();
    }

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      console.log("Auth Failed: Missing or invalid Authorization header");
      return res.status(401).json({ error: "Unauthorized" });
    }
    const token = authHeader.split(" ")[1];

    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
      next();
    } catch (error: any) {
      console.log("Auth Failed: Invalid token", error);
      const isExpired = error.name === "TokenExpiredError";
      res.status(401).json({ 
        error: isExpired ? `Token expired: ${error.message}` : "Invalid token",
        code: isExpired ? "TOKEN_EXPIRED" : "INVALID_TOKEN",
        details: error.message
      });
    }
  };

  // Login Endpoint
  app.post("/api/login", async (req, res) => {
    try {
      const user = db.prepare("SELECT * FROM users WHERE email = ?").get(req.body.email) as any;
      if (!user || !(await bcrypt.compare(req.body.password, user.password))) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: "30d" });
      res.json({ success: true, token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
    } catch (error) {
      res.status(500).json({ error: "Server error" });
    }
  });

  // Forgot Password
  app.post("/api/forgot-password", async (req, res) => {
    try {
      const { email } = req.body;
      const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email) as any;
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const resetToken = crypto.randomBytes(32).toString('hex');
      const resetTokenExpiry = new Date(Date.now() + 3600000).toISOString(); // 1 hour

      db.prepare("UPDATE users SET resetToken = ?, resetTokenExpiry = ? WHERE id = ?").run(resetToken, resetTokenExpiry, user.id);

      const resetUrl = `http://localhost:3000/verify-reset?token=${resetToken}`;
      console.log(`[EMAIL] Password reset requested for ${email}. Verification URL: ${resetUrl}`);
      
      res.json({ success: true, message: "Verification link sent to email." });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Verify Reset
  app.get("/api/verify-reset", async (req, res) => {
      try {
        const { token } = req.query;
        const user = db.prepare("SELECT * FROM users WHERE resetToken = ?").get(token) as any;
        
        if (!user || new Date(user.resetTokenExpiry) < new Date()) {
          return res.status(400).json({ error: "Invalid or expired token" });
        }

        const newPassword = crypto.randomBytes(8).toString('hex');
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        
        db.prepare("UPDATE users SET password = ?, resetToken = NULL, resetTokenExpiry = NULL WHERE id = ?").run(hashedPassword, user.id);
        
        console.log(`[EMAIL] New password generated for ${user.email}: ${newPassword}`);
        
        res.send("Password successfully reset. A new password has been sent to your email.");
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
  });

  // Password Migration Endpoint
  app.get("/api/migrate-passwords", async (req, res) => {
    try {
      const users = db.prepare("SELECT * FROM users").all() as any[];
      let migratedCount = 0;

      for (const user of users) {
        if (!user.password.startsWith("$2")) {
          const hashedPassword = await bcrypt.hash(user.password, 10);
          db.prepare("UPDATE users SET password = ? WHERE id = ?").run(hashedPassword, user.id);
          migratedCount++;
        }
      }

      res.json({ message: "Migration complete", migratedCount });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Protect all API routes except login, register, and /api/migrate-passwords
  app.use("/api/*", (req, res, next) => {
    const publicPaths = ["/api/login", "/api/register", "/api/migrate-passwords", "/api/forgot-password", "/api/verify-reset"];
    if (publicPaths.includes(req.path)) return next();
    authenticate(req, res, next);
  });

  // Check Session Endpoint - Now uses req.user from authenticate middleware
  app.get("/api/me", (req: any, res) => {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    res.json({ user: req.user });
  });

  // Helper to get settings
  const getSetting = (id: string): any => {
    try {
      const row = db.prepare("SELECT value FROM settings WHERE id = ?").get(id) as any;
      if (!row) return null;
      try {
        return JSON.parse(row.value);
      } catch {
        return row.value;
      }
    } catch (e) {
      return null;
    }
  };

  // Secure API routes
  app.post("/api/ai/generate", async (req, res) => {
    try {
      const { prompt, model } = req.body;
      const aiSettings = getSetting('ai_copywriter_settings');
      
      const freeModels = ["gemini-3-flash-preview", "gemini-3.1-flash-lite-preview"];
      
      let ai: GoogleGenAI;
      if (freeModels.includes(model)) {
        ai = new GoogleGenAI({});
      } else {
        const apiKey = aiSettings?.modelApiKeys?.[model] || process.env.GEMINI_API_KEY;
        if (!apiKey) throw new Error("No API key configured for this paid model");
        ai = new GoogleGenAI({ apiKey });
      }
      
      const response = await ai.models.generateContent({
        model: model || "gemini-3.1-flash-lite-preview",
        contents: prompt,
      });
      
      res.json({ text: response.text });
    } catch (error: any) {
      console.error("AI Generation Error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/seo/check-rank", async (req, res) => {
    try {
      const { keyword, targetDomain, tool, searchDepth, device, location } = req.body;
      const seoSettings = getSetting('seo_settings');
      let result;
      
      if (tool === "Serper") {
        const apiKey = seoSettings?.serperApiKey;
        if (!apiKey) throw new Error("Serper API key missing");
        
        let targetLocation = location;
        if (targetLocation && !targetLocation.toLowerCase().includes("kingdom") && !targetLocation.toLowerCase().endsWith("uk")) {
          targetLocation = `${targetLocation}, United Kingdom`;
        }

        const body: any = { 
          q: keyword, 
          num: searchDepth ? searchDepth * 10 : 10, 
          type: device === "mobile" ? "mobile" : "search",
          gl: "uk",
          hl: "en-gb"
        };
        
        if (targetLocation) {
          body.location = targetLocation;
        }

        const response = await fetch("https://google.serper.dev/search", {
          method: "POST",
          headers: {
            "X-API-KEY": apiKey,
            "Content-Type": "application/json"
          },
          body: JSON.stringify(body)
        });
        result = await response.json();
      } else if (tool === "Scrapingdog") {
        const apiKey = seoSettings?.scrapingdogApiKey;
        if (!apiKey) throw new Error("Scrapingdog API key missing");
        
        let targetLocation = location;
        if (targetLocation && !targetLocation.toLowerCase().includes("kingdom") && !targetLocation.toLowerCase().endsWith("uk")) {
          targetLocation = `${targetLocation}, United Kingdom`;
        }

        let url = `https://api.scrapingdog.com/google?api_key=${apiKey}&q=${encodeURIComponent(keyword)}&results=${searchDepth ? searchDepth * 10 : 10}${device === "mobile" ? "&device=mobile" : ""}&gl=uk&hl=en-gb`;
        
        if (targetLocation) {
          url += `&location=${encodeURIComponent(targetLocation)}`;
        }

        const response = await fetch(url);
        result = await response.json();
      } else {
        throw new Error("Unsupported tool");
      }
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Helper to get columns for a table
  const getTableColumns = (table: string): string[] => {
    try {
      const columns = db.prepare(`PRAGMA table_info("${table}")`).all();
      return columns.map((col: any) => col.name);
    } catch (e: any) {
      console.error(`Error getting columns for ${table}:`, e.message);
      return [];
    }
  };

  // Generic CRUD API for all entities
  app.get("/api/:entity", (req, res) => {
    const { entity } = req.params;
    try {
      const rows = db.prepare(`SELECT * FROM ${entity}`).all();
      
      // Parse JSON fields
      const parsedRows = rows.map((row: any) => {
        const newRow = { ...row };
        Object.keys(newRow).forEach(key => {
          if (typeof newRow[key] === 'string' && (newRow[key].startsWith('[') || newRow[key].startsWith('{'))) {
            try {
              newRow[key] = JSON.parse(newRow[key]);
            } catch (e) {
              // Not JSON
            }
          }
        });
        return newRow;
      });

      res.json(parsedRows);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/:entity", async (req, res) => {
    const { entity } = req.params;
    try {
      const data = req.body;
      
      // Hash password if entity is users
      if (entity === 'users' && data.password) {
        data.password = await bcrypt.hash(data.password, 10);
      }

      const columns = getTableColumns(entity);
      
      const filteredData: any = {};
      columns.forEach(col => {
        if (data[col] !== undefined) {
          let val = data[col];
          if (typeof val === 'boolean') val = val ? 1 : 0;
          if (typeof val === 'object' && val !== null) val = JSON.stringify(val);
          filteredData[col] = val;
        }
      });

      const keys = Object.keys(filteredData);
      const values = Object.values(filteredData);
      
      if (keys.length === 0) {
        return res.status(400).json({ error: "No valid columns provided for this entity" });
      }

      const placeholders = keys.map(() => '?').join(', ');
      const sql = `INSERT OR REPLACE INTO "${entity}" (${keys.map(k => `"${k}"`).join(', ')}) VALUES (${placeholders})`;
      
      console.log(`POST /api/${entity}: ${sql}`);
      db.prepare(sql).run(...values);
      
      // Broadcast update
      io.emit("entity_updated", { entity, id: data.id, action: "upsert", data });
      
      res.json({ success: true, id: data.id });
    } catch (error: any) {
      console.error(`Error in POST /api/${entity}:`, error);
      res.status(500).json({ error: error.message });
    }
  });

  app.put("/api/:entity/:id", async (req, res) => {
    const { entity, id } = req.params;
    try {
      const data = req.body;
      const columns = getTableColumns(entity);
      
      const filteredData: any = {};
      columns.forEach(col => {
        if (data[col] !== undefined && col !== 'id') {
          let val = data[col];
          if (typeof val === 'boolean') val = val ? 1 : 0;
          if (typeof val === 'object' && val !== null) val = JSON.stringify(val);
          filteredData[col] = val;
        }
      });

      const keys = Object.keys(filteredData);
      if (keys.length === 0) {
        return res.status(400).json({ error: "No valid fields to update" });
      }

      const setClause = keys.map(k => `"${k}" = ?`).join(", ");
      const values = Object.values(filteredData);

      const stmt = db.prepare(`UPDATE "${entity}" SET ${setClause} WHERE id = ?`);
      const result = stmt.run(...values, id);
      
      console.log(`PUT /api/${entity}/${id} - Changes: ${result.changes}`);
      
      if (result.changes === 0) {
        // Fallback for case-insensitive ID match if needed, but standard should work
        return res.status(404).json({ error: `No ${entity} found with id ${id}` });
      }
      
      const row = db.prepare(`SELECT * FROM "${entity}" WHERE id = ?`).get(id);
      
      // Attempt to parse JSON strings back to objects
      const parsedRow = { ...row as object };
      for (const key in parsedRow) {
        try {
          if (typeof (parsedRow as any)[key] === 'string' && ((parsedRow as any)[key].startsWith('{') || (parsedRow as any)[key].startsWith('['))) {
             (parsedRow as any)[key] = JSON.parse((parsedRow as any)[key]);
          }
        } catch { /* ignore */ }
      }

      // Broadcast update
      io.emit("entity_updated", { entity, id, action: "update", data: parsedRow });

      res.json(parsedRow);
    } catch (error: any) {
      console.error(`Error in PUT /api/${entity}/${id}:`, error);
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/:entity/:id", (req, res) => {
    const { entity, id } = req.params;
    try {
      console.log(`DELETE /api/${entity}/${id}`);
      db.prepare(`DELETE FROM "${entity}" WHERE id = ?`).run(id);
      
      // Broadcast deletion
      io.emit("entity_updated", { entity, id, action: "delete" });
      
      res.json({ success: true });
    } catch (error: any) {
      console.error(`Error in DELETE /api/${entity}/${id}:`, error);
      res.status(500).json({ error: error.message });
    }
  });

  const performBatchInsert = async (entity: string, items: any[]) => {
    let dataToInsert = items;
    const columns = getTableColumns(entity);
    
    // Handle password hashing for users
    if (entity === 'users') {
      dataToInsert = await Promise.all(dataToInsert.map(async (user: any) => {
        if (user.password) {
          return {
            ...user,
            password: await bcrypt.hash(user.password, 10)
          };
        }
        return user;
      }));
    }

    const insert = db.transaction((rows) => {
      for (const data of rows) {
        const filteredData: any = {};
        columns.forEach(col => {
          if (data[col] !== undefined) {
            let val = data[col];
            if (typeof val === 'boolean') val = val ? 1 : 0;
            if (typeof val === 'object' && val !== null) val = JSON.stringify(val);
            filteredData[col] = val;
          }
        });

        const keys = Object.keys(filteredData);
        const values = Object.values(filteredData);

        if (keys.length === 0) continue;

        const placeholders = keys.map(() => '?').join(', ');
        const sql = `INSERT OR REPLACE INTO "${entity}" (${keys.map(k => `"${k}"`).join(', ')}) VALUES (${placeholders})`;
        db.prepare(sql).run(...values);
      }
    });

    insert(dataToInsert);
    return dataToInsert.length;
  };

  // Specialized routes for bootstrapping initial data if needed
  app.post("/api/batch/:entity", async (req, res) => {
    const { entity } = req.params;
    try {
      const count = await performBatchInsert(entity, req.body);
      // Broadcast batch update
      io.emit("entity_updated", { entity, action: "batch", count });
      res.json({ success: true, count });
    } catch (error: any) {
      console.error(`Error in BATCH POST /api/batch/${entity}:`, error);
      res.status(500).json({ error: error.message });
    }
  });

  // Admin: Clear and Populate Demo Data
  app.post("/api/admin/clear-demo-data", (req, res) => {
    try {
      const tables = [
        "accounts", "leads", "deals", "seo_rankings", "seo_mappings",
        "keyword_performance", "domain_assets", "hosting_assets",
        "activity_logs", "workflows", "workflow_requests", "dynamic_forms",
        "slas", "email_templates", "generated_reports",
        "contacts", "campaigns", "smtp_configs", "backups", "tickets", "ticket_messages", "orders",
        "calendar_events"
      ];
      tables.forEach(table => {
        db.prepare(`DELETE FROM "${table}"`).run();
      });
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/admin/populate-demo-data", async (req, res) => {
    try {
      const dataMap: any = {
        leads: MOCK.MOCK_LEADS,
        accounts: MOCK.MOCK_ACCOUNTS,
        deals: MOCK.MOCK_DEALS,
        workflows: MOCK.MOCK_WORKFLOWS,
        email_templates: MOCK.MOCK_EMAIL_TEMPLATES,
        activity_logs: MOCK.MOCK_LOGS,
        backups: MOCK.MOCK_BACKUPS,
        contacts: MOCK.MOCK_CONTACTS,
        domain_assets: MOCK.MOCK_DOMAINS,
        hosting_assets: MOCK.MOCK_HOSTING,
        users: MOCK.MOCK_USERS,
        groups: MOCK.MOCK_GROUPS,
        dynamic_forms: MOCK.MOCK_FORMS,
        slas: MOCK.MOCK_SLAS,
        campaigns: MOCK.MOCK_CAMPAIGNS,
        smtp_configs: MOCK.MOCK_SMTP,
        seo_rankings: MOCK.MOCK_SEO,
        keyword_performance: MOCK.MOCK_KEYWORD_PERFORMANCE,
        tickets: MOCK.MOCK_TICKETS,
        ticket_messages: MOCK.MOCK_TICKET_MESSAGES,
        orders: MOCK.MOCK_ORDERS,
        calendar_events: MOCK.MOCK_CALENDAR_EVENTS
      };
      
      for (const [entity, items] of Object.entries(dataMap)) {
        await performBatchInsert(entity, items as any[]);
      }
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // DNS/RDAP placeholders
  app.get("/api/dns-lookup/:domain", (req, res) => {
    res.json({ ip: "1.2.3.4" });
  });

  app.get("/api/rdap-lookup/:domain", (req, res) => {
    res.json({ 
      registrar: "Example Registrar", 
      expiry: "2026-12-31",
      nameservers: ["ns1.example.com", "ns2.example.com"]
    });
  });

  // Vite middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Set default admin
  const adminUser = db.prepare("SELECT * FROM users WHERE email = ?").get("admin@example.com");
  if (!adminUser) {
    const hashedPassword = await bcrypt.hash("admin123", 10);
    db.prepare("INSERT OR REPLACE INTO users (id, email, password, name, role, status) VALUES (?, ?, ?, ?, ?, ?)").run(
      "admin-user-id",
      "admin@example.com",
      hashedPassword,
      "Admin",
      "Admin",
      "Active"
    );
    console.log("Default admin user created.");
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
