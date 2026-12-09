import { createServerFn } from "@tanstack/react-start";
import { checkLead, type LeadResult } from "./leadSchema";
import { saveLead } from "./leads.server";

export const submitLead = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => checkLead(d))
  .handler(async ({ data }): Promise<LeadResult> => (data.ok ? saveLead(data.lead) : data));
