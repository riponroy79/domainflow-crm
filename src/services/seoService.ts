import { SEOSettings, SERPResult } from "../types";

export interface RankCheckResult {
  position: number;
  results: SERPResult[];
}

const USER_AGENTS = {
  desktop: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36",
  mobile: "Mozilla/5.0 (Linux; Android 13; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Mobile Safari/537.36"
};

const PROXIES = {
  AllOrigins: "https://api.allorigins.win/get?url=",
  Codetabs: "https://api.codetabs.com/v1/proxy/?quest=",
  CORSProxy: "https://corsproxy.io/?"
};

export class SEOService {
  private static getUKParams() {
    return {
      gl: "gb",
      hl: "en",
      google_domain: "google.co.uk",
      pws: "0"
    };
  }

  static async checkRank(
    keyword: string,
    targetDomain: string,
    settings: SEOSettings,
    device: "desktop" | "mobile" = "desktop",
    location?: string
  ): Promise<RankCheckResult> {
    const { defaultTool, searchDepth } = settings;
    const cleanTarget = targetDomain.replace(/^(https?:\/\/)?(www\.)?/, "").split("/")[0].toLowerCase();
    
    // DataForSeo and Proxy are handled client-side in this draft for flexibility
    if (defaultTool === "Dataforseo") {
      return this.checkWithDataForSeo(
        keyword, 
        cleanTarget, 
        settings.dataforseoApiLogin || "", 
        settings.dataforseoApiPassword || "", 
        searchDepth, 
        device,
        location
      );
    }

    if (defaultTool === "Proxy") {
      return this.checkWithProxy(keyword, cleanTarget, searchDepth, device, location);
    }

    const token = localStorage.getItem("crm_auth_token");
    const response = await fetch("/api/seo/check-rank", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ keyword, targetDomain: cleanTarget, tool: defaultTool, searchDepth, device, location }),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to check rank");
    }
    const data = await response.json();

    const results: SERPResult[] = [];
    let position = 0;

    const organicResults = data.organic_results || data.organic_data || data.organic || [];
    
    organicResults.forEach((item: any, idx: number) => {
        const globalPos = item.rank_group || idx + 1;
        const itemUrl = item.link || item.url || "";
        const res = {
            title: item.title,
            url: itemUrl,
            snippet: item.snippet || item.description,
            position: globalPos
        };
        results.push(res);
        if (position === 0 && itemUrl.toLowerCase().includes(cleanTarget)) {
            position = globalPos;
        }
    });

    return { position: position || 101, results };
  }

  private static async checkWithDataForSeo(
    keyword: string,
    target: string,
    apiLogin: string,
    apiPass: string,
    pages: number,
    device: "desktop" | "mobile",
    location?: string
  ): Promise<RankCheckResult> {
    // DataForSeo uses auth header: 'Authorization': 'Basic ' + btoa(login + ":" + password)
    const results: SERPResult[] = [];
    let position = 0;

    const auth = btoa(`${apiLogin}:${apiPass}`);
    
    // Default to UK if searching for UK business
    const body: any = {
      keyword: keyword,
      location_code: 2826, // United Kingdom
      language_code: "en",
      device: device,
      depth: pages * 10
    };

    if (location) {
      body.location_name = location;
    }

    const response = await fetch("https://api.dataforseo.com/v3/serp/google/organic/live/advanced", {
      method: "POST",
      headers: {
        "Authorization": "Basic " + auth,
        "Content-Type": "application/json"
      },
      body: JSON.stringify([body])
    });

    const data = await response.json();
    const items = data.tasks?.[0]?.result?.[0]?.items;

    if (items) {
      items.forEach((item: any, idx: number) => {
        if (item.type !== "organic") return;
        const globalPos = item.rank_group || idx + 1;
        const res = {
          title: item.title,
          url: item.url,
          snippet: item.description,
          position: globalPos
        };
        results.push(res);
        if (position === 0 && item.url.toLowerCase().includes(target)) {
          position = globalPos;
        }
      });
    }

    return { position: position || 101, results };
  }

  private static async checkWithProxy(
    keyword: string,
    target: string,
    pages: number,
    device: "desktop" | "mobile",
    location?: string
  ): Promise<RankCheckResult> {
    const results: SERPResult[] = [];
    let position = 0;

    // Use CORSProxy.io as default
    for (let p = 0; p < pages; p++) {
      const start = p * 10;
      let googleUrl = `https://www.google.co.uk/search?q=${encodeURIComponent(keyword)}&gl=uk&hl=en-gb&pws=0&start=${start}`;
      
      if (location) {
        googleUrl += `&uule=${this.generateUule(location)}`;
      }

      const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(googleUrl)}`;
      
      try {
        const response = await fetch(proxyUrl, {
          headers: { "User-Agent": device === "mobile" ? USER_AGENTS.mobile : USER_AGENTS.desktop }
        });
        const html = await response.text();
        
        // Basic parser for Google HTML - very fragile but requested as "Proxy Option"
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, "text/html");
        const entries = doc.querySelectorAll("div.g, div.v7W49e > div");
        
        entries.forEach((el, idx) => {
          const title = el.querySelector("h3")?.textContent || "";
          const url = el.querySelector("a")?.getAttribute("href") || "";
          const snippet = el.querySelector("div.VwiC3b")?.textContent || "";
          
          if (title && url) {
            const globalPos = p * 10 + idx + 1;
            const res = { title, url, snippet, position: globalPos };
            results.push(res);
            if (position === 0 && url.toLowerCase().includes(target)) {
              position = globalPos;
            }
          }
        });
      } catch (e) {
        console.error("Proxy scan failed", e);
      }
      
      if (position !== 0) break;
    }

    return { position: position || 101, results };
  }

  // UULE generation helper for Google search location targeting via URL
  private static generateUule(location: string): string {
    const secret = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
    const loc = `role:1 producer:12 prove:0 stage:576000000 location:"${location}"`;
    const canonical = btoa(location);
    const key = secret[location.length % secret.length];
    return `w+CAIQICI${key}${canonical}`;
  }
}
