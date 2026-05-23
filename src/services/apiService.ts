export class ApiService {
  private static getHeaders() {
    const token = localStorage.getItem("crm_auth_token");
    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }

  static async login(email: string, password: string): Promise<any> {
    const response = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!response.ok) throw new Error("Invalid credentials");
    return response.json();
  }

  static async me(): Promise<any> {
    const response = await fetch("/api/me", { headers: this.getHeaders() });
    if (!response.ok) throw new Error("Unauthorized");
    return response.json();
  }

  static async get<T>(entity: string): Promise<T[]> {
    const response = await fetch(`/api/${entity}`, { headers: this.getHeaders() });
    if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        const status = response.status;
        const msg = errorBody.error || `Failed to fetch ${entity}`;
        throw new Error(`${msg} (${status})`);
    }
    return response.json();
  }

  static async post<T>(entity: string, data: T): Promise<void> {
    const response = await fetch(`/api/${entity}`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      throw new Error(errorBody.error || `Failed to save ${entity}`);
    }
  }

  static async put<T>(entityOrPath: string, data: any): Promise<any> {
    let url = `/api/${entityOrPath}`;
    if (!entityOrPath.includes("/") && data.id) {
      url = `/api/${entityOrPath}/${data.id}`;
    }
    
    const response = await fetch(url, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      throw new Error(errorBody.error || `Failed to update`);
    }
    return response.json();
  }

  static async batch<T>(entity: string, data: T[]): Promise<void> {
    const response = await fetch(`/api/batch/${entity}`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      throw new Error(errorBody.error || `Failed to batch save ${entity}`);
    }
  }

  static async delete(entity: string, id: string): Promise<void> {
    const response = await fetch(`/api/${entity}/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });
    if (!response.ok) throw new Error(`Failed to delete ${entity}`);
  }

  static async aiGenerate(prompt: string, model: string = "gemini-1.5-flash"): Promise<{ text: string }> {
    const response = await fetch("/api/ai/generate", {
      method: "POST",
      headers: this.getHeaders(),
      body: JSON.stringify({ prompt, model }),
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error || "AI generation failed");
    }
    return response.json();
  }
}
