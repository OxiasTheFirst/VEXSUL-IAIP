import { api } from "@/lib/platform/http";

export interface Site {
  id: string;
  name: string;
  code: string;
  companyId: string;
  region?: string;
  timezone?: string;
}

export const siteService = {
  /**
   * Fetches sites for the currently authenticated company.
   */
  async getMySites(): Promise<Site[]> {
    try {
      const res = await api.get<{ data: Site[] }>("/companies/me/sites");
      if (res && Array.isArray(res.data)) {
        return res.data;
      }
      return [];
    } catch (err) {
      console.error("Failed to fetch sites:", err);
      return [];
    }
  },
};
