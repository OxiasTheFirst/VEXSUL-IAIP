import { endpoints } from "./endpoints";
import { api } from "./http";
import { authStore } from "./auth";

export interface CompanyProfile {
  id: string;
  name: string;
  code: string;
  industry?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  phone?: string;
  email?: string;
  website?: string;
}

export const companyService = {
  /** GET /companies/me */
  async get(): Promise<CompanyProfile> {
    const res = await api.get<{ data: CompanyProfile }>("/companies/me");
    return res.data;
  },

  /** PATCH /companies/me */
  async update(input: Partial<CompanyProfile>): Promise<CompanyProfile> {
    const res = await api.patch<{ data: CompanyProfile }>("/companies/me", input);
    
    const session = authStore.getSession();
    if (session && session.user) {
      authStore.setSession({
        ...session,
        user: {
          ...session.user,
          company: {
            ...session.user.company,
            ...res.data,
          } as any,
        },
      });
    }

    return res.data;
  },
};
