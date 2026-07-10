// ============================================================
// AI CONTRACT EXTRACTION ENGINE
// Sophisticated rule-based + pattern-matching engine that
// simulates LLM-style structured extraction from contract text.
// ============================================================

import type {
  AiExtractionResult,
  Clause,
  Obligation,
  Party,
  RiskLevel,
  ObligationType,
  Priority,
} from "./types";
import { generateId } from "./utils";

// ============================================================
// SAMPLE CONTRACT TEMPLATES (for demo uploads)
// ============================================================
export const SAMPLE_CONTRACTS: Record<string, { title: string; text: string; type: string }> = {
  nda: {
    title: "Mutual Non-Disclosure Agreement — TechCorp & DataFlow",
    type: "NDA",
    text: `MUTUAL NON-DISCLOSURE AGREEMENT

This Mutual Non-Disclosure Agreement ("Agreement") is entered into as of March 15, 2025 (the "Effective Date") by and between TechCorp Solutions Inc., a Delaware corporation with offices at 100 Market Street, San Francisco, CA ("TechCorp"), and DataFlow Systems LLC, a California limited liability company with offices at 200 Innovation Way, San Jose, CA ("DataFlow").

1. PURPOSE. The parties wish to explore a potential business relationship and may disclose confidential information to each other.

2. CONFIDENTIALITY. Each party agrees to hold the other party's Confidential Information in strict confidence for a period of five (5) years from the date of disclosure. The receiving party shall not disclose such information to any third party without prior written consent.

3. TERM. This Agreement shall commence on the Effective Date and shall expire on March 15, 2026, unless terminated earlier by either party with thirty (30) days written notice.

4. RENEWAL. This Agreement shall automatically renew for successive one-year terms unless either party provides written notice of non-renewal at least sixty (60) days prior to the expiration of the then-current term.

5. PENALTIES. Any breach of the confidentiality obligations shall result in liquidated damages of $50,000 per violation, in addition to any other remedies available at law.

6. INSURANCE. Each party shall maintain commercial general liability insurance with minimum coverage of $1,000,000 per occurrence.

7. GOVERNING LAW. This Agreement shall be governed by the laws of the State of California.

8. RETURN OF MATERIALS. Upon termination, the receiving party shall return or destroy all Confidential Information within ten (10) business days.

9. COMPLIANCE. Both parties shall comply with all applicable laws and regulations, including but not limited to GDPR, CCPA, and export control laws.

Signed and agreed:
TechCorp Solutions Inc.
By: Sarah Chen, VP of Business Development
Email: sarah.chen@techcorp.com

DataFlow Systems LLC
By: Michael Rodriguez, CTO
Email: mike.rodriguez@dataflow.io`,
  },
  msa: {
    title: "Master Services Agreement — Acme Cloud & Globex",
    type: "MSA",
    text: `MASTER SERVICES AGREEMENT

This Master Services Agreement ("Agreement") is made effective as of January 1, 2025 ("Effective Date") by and between Acme Cloud Services, a Washington corporation ("Provider"), and Globex Corporation, a New York corporation ("Client").

1. SERVICES. Provider shall perform the cloud infrastructure services described in one or more Statements of Work ("SOWs").

2. PAYMENT TERMS. Client shall pay Provider's invoices within thirty (30) days of the invoice date. Invoices not paid within forty-five (45) days shall accrue interest at 1.5% per month.

3. TERM AND TERMINATION. This Agreement commences on the Effective Date and continues for an initial term of three (3) years. Either party may terminate for material breach with sixty (60) days written notice. Upon termination, all SOWs shall terminate except for survival clauses.

4. RENEWAL. The Agreement shall automatically renew for two-year terms unless either party provides ninety (90) days written notice prior to the end of the current term.

5. DELIVERABLES. Provider shall deliver monthly performance reports by the 5th business day of each month. Annual security audit reports are due by March 31st of each year.

6. PENALTIES. Service Level Agreement violations shall result in service credits of 10% of monthly fees per 0.1% uptime below 99.9%. Repeated SLA breaches (3+ in a quarter) entitle Client to terminate without penalty.

7. INSURANCE. Provider shall maintain cyber liability insurance of $5,000,000, professional liability of $2,000,000, and general liability of $1,000,000.

8. COMPLIANCE. Provider shall maintain SOC 2 Type II, ISO 27001, and HIPAA compliance throughout the term. Annual compliance certifications must be provided to Client.

9. DATA PROTECTION. Provider shall implement and maintain technical and organizational measures to protect Client data. Breach notification must occur within seventy-two (72) hours of discovery.

10. INDEMNIFICATION. Provider shall indemnify Client against any third-party claims arising from Provider's gross negligence or willful misconduct, capped at $10,000,000.

11. NOTICE. All notices shall be in writing and delivered to:
Provider: legal@acmecloud.com
Client: contracts@globex.com

12. CONTINUOUS OBLIGATIONS. Provider shall maintain a 24/7 security operations center and conduct quarterly penetration testing throughout the term.

Signed:
Acme Cloud Services — By: Jennifer Park, CEO
Globex Corporation — By: David Kim, General Counsel`,
  },
  employment: {
    title: "Senior Executive Employment Agreement — Dr. Alex Morgan",
    type: "Employment",
    text: `EXECUTIVE EMPLOYMENT AGREEMENT

This Executive Employment Agreement ("Agreement") is entered into as of February 1, 2025, by and between Quantum Industries Inc. (the "Company") and Dr. Alex Morgan ("Executive").

1. POSITION. Executive shall serve as Chief Technology Officer (CTO) reporting to the CEO.

2. COMPENSATION. Base salary of $350,000 per year, payable bi-weekly. Annual bonus target of 30% of base salary, paid within 60 days of fiscal year end. Equity grant of 250,000 restricted stock units vesting over 4 years.

3. TERM. The initial term is three (3) years commencing February 1, 2025 and ending January 31, 2028, with automatic one-year renewals.

4. TERMINATION. Either party may terminate with ninety (90) days written notice. Upon termination without cause, Executive receives 12 months severance and 12 months of health benefits continuation.

5. NON-COMPETE. Executive shall not engage in any competing business for twelve (12) months following termination within a 50-mile radius of any Company office.

6. CONFIDENTIALITY. Executive shall maintain confidentiality of all proprietary information during and after employment for a period of seven (7) years.

7. INTELLECTUAL PROPERTY. All inventions created during employment belong to the Company. Executive shall assign all rights and execute necessary documents within thirty (30) days of request.

8. NOTICE PERIOD. Either party must provide ninety (90) days written notice of non-renewal prior to the end of the current term.

9. DELIVERABLES. Executive shall deliver an annual technology roadmap by Q1 of each year and quarterly board presentations.

10. COMPLIANCE. Executive shall comply with all Company policies, SEC regulations, and applicable employment laws including FLSA and ADA.

11. INSURANCE. Company shall maintain Directors & Officers liability insurance of $10,000,000 covering Executive during employment.

12. PENALTIES. Breach of non-compete or confidentiality provisions shall result in forfeiture of unvested equity and repayment of severance.

Signed:
Quantum Industries Inc. — By: Robert Steel, CEO
Dr. Alex Morgan`,
  },
  sows: {
    title: "Statement of Work — Mobile App Development",
    type: "SOW",
    text: `STATEMENT OF WORK

SOW #2025-014 — Mobile Application Development
Effective Date: April 1, 2025
Client: BrightWave Marketing Inc.
Provider: Pixelforge Studio LLC

1. SCOPE. Provider shall develop a cross-platform mobile application for iOS and Android per the specifications in Schedule A.

2. TIMELINE & DELIVERABLES.
   - Phase 1: UI/UX Design mockups — Due April 30, 2025
   - Phase 2: Alpha build — Due June 15, 2025
   - Phase 3: Beta build with testing — Due July 30, 2025
   - Phase 4: Production release to App Stores — Due August 31, 2025

3. PAYMENT. Total project fee: $180,000, payable as:
   - 30% upfront ($54,000) upon SOW execution
   - 25% upon Phase 2 delivery ($45,000)
   - 25% upon Phase 3 delivery ($45,000)
   - 20% upon final delivery ($36,000)
   Invoices are due within fifteen (15) days.

4. PENALTIES. Late delivery beyond 5 business days incurs a penalty of 0.5% of total contract value per day, capped at 10%.

5. ACCEPTANCE. Client has ten (10) business days to accept or reject each deliverable in writing. Failure to respond constitutes acceptance.

6. CHANGE ORDERS. Any scope changes must be documented in a written Change Order signed by both parties before work begins.

7. WARRANTY. Provider warrants the application will be free of material defects for ninety (90) days post-delivery.

8. TERM. This SOW expires upon final acceptance and the warranty period end (approximately November 30, 2025).

9. RENEWAL. Annual maintenance and support may be added via a separate SOW. Notice of intent to renew must be given thirty (30) days before expiration.

10. INSURANCE. Provider shall maintain professional liability insurance of $2,000,000 and workers' compensation as required by law.

11. COMPLIANCE. Application must comply with Apple App Store Review Guidelines, Google Play Policies, GDPR, and CCPA.

12. RESPONSIBLE PARTIES.
   - Provider Project Lead: Maya Patel (maya@pixelforge.studio)
   - Client Product Owner: James Wilson (james@brightwave.com)

Signed:
Pixelforge Studio LLC — By: Maya Patel
BrightWave Marketing Inc. — By: James Wilson`,
  },
  lease: {
    title: "Commercial Office Lease Agreement — 5-Year Term",
    type: "Lease",
    text: `COMMERCIAL LEASE AGREEMENT

This Commercial Lease Agreement ("Lease") is made as of May 1, 2025, by and between Prime Properties LLC ("Landlord") and Nebula Robotics Inc. ("Tenant").

1. PREMISES. Landlord leases to Tenant approximately 12,000 square feet of office space located at 450 Tech Plaza, Suite 200, Austin, TX 78701.

2. TERM. The lease term is five (5) years commencing May 1, 2025 and ending April 30, 2030.

3. RENT. Base rent is $36,000 per month ($36/sqft annually), payable on the 1st of each month. Late fee of 5% applies if paid after the 5th. Annual rent escalation of 3% commencing year 2.

4. SECURITY DEPOSIT. Tenant shall pay a security deposit of $108,000 (3 months rent) upon execution.

5. RENEWAL. Tenant has the option to renew for one additional 5-year term provided Tenant gives Landlord 180 days written notice prior to lease expiration.

6. NOTICE PERIOD. Either party must provide 180 days written notice of intent to terminate or non-renew.

7. INSURANCE. Tenant shall maintain commercial general liability of $2,000,000 per occurrence, property insurance for tenant improvements, and business interruption insurance. Landlord shall be named as additional insured.

8. MAINTENANCE. Tenant is responsible for interior maintenance. Landlord is responsible for structural and common area maintenance.

9. COMPLIANCE. Tenant shall comply with all ADA requirements, building codes, and zoning ordinances. Tenant shall not use premises for any unlawful purpose.

10. PENALTIES. Early termination by Tenant requires payment of remaining rent obligation minus Landlord's duty to mitigate. Holdover tenancy incurs 150% of base rent.

11. CONTINUOUS OBLIGATIONS. Tenant shall maintain premises in good condition and pay all utilities throughout the term. Annual fire safety inspection due each January.

12. DELIVERABLES. Tenant shall provide Landlord with annual insurance certificates by May 1st of each year.

Signed:
Prime Properties LLC — By: Linda Hartman, Property Manager
Nebula Robotics Inc. — By: Eric Stone, COO`,
  },
};

// ============================================================
// EXTRACTION PATTERNS
// ============================================================

interface DateMatch { text: string; iso: string; }

const MONTHS = "(January|February|March|April|May|June|July|August|September|October|November|December)";
const MONTHS_SHORT = "(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)";

function parseDate(text: string): string | undefined {
  if (!text) return undefined;
  // Try "Month DD, YYYY"
  const m1 = text.match(new RegExp(`${MONTHS}\\s+(\\d{1,2})(?:st|nd|rd|th)?,?\\s+(\\d{4})`, "i"));
  if (m1) return normalizeDate(m1[1], m1[2], m1[3]);
  // Try "DD Month YYYY"
  const m2 = text.match(new RegExp(`(\\d{1,2})(?:st|nd|rd|th)?\\s+${MONTHS}\\s+(\\d{4})`, "i"));
  if (m2) return normalizeDate(m2[2], m2[1], m2[3]);
  // Try "YYYY-MM-DD"
  const m3 = text.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (m3) return `${m3[1]}-${m3[2]}-${m3[3]}T00:00:00.000Z`;
  // Try "MM/DD/YYYY"
  const m4 = text.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (m4) {
    const yr = parseInt(m4[3]);
    const mo = parseInt(m4[1]);
    const day = parseInt(m4[2]);
    return `${yr}-${String(mo).padStart(2, "0")}-${String(day).padStart(2, "0")}T00:00:00.000Z`;
  }
  return undefined;
}

function normalizeDate(monthName: string, day: string, year: string): string {
  const monthMap: Record<string, number> = {
    january: 0, february: 1, march: 2, april: 3, may: 4, june: 5,
    july: 6, august: 7, september: 8, october: 9, november: 10, december: 11,
    jan: 0, feb: 1, mar: 2, apr: 3, jun: 5, jul: 6, aug: 7, sep: 8, sept: 8, oct: 9, nov: 10, dec: 11,
  };
  const mo = monthMap[monthName.toLowerCase()];
  const yr = parseInt(year);
  const d = parseInt(day);
  if (mo === undefined || isNaN(yr) || isNaN(d)) return new Date().toISOString();
  return `${yr}-${String(mo + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}T00:00:00.000Z`;
}

function findDates(text: string): DateMatch[] {
  const results: DateMatch[] = [];
  const patterns = [
    new RegExp(`${MONTHS}\\s+(\\d{1,2})(?:st|nd|rd|th)?,?\\s+(\\d{4})`, "gi"),
    new RegExp(`(\\d{1,2})(?:st|nd|rd|th)?\\s+${MONTHS}\\s+(\\d{4})`, "gi"),
    /(\d{4})-(\d{2})-(\d{2})/g,
    /(\d{1,2})\/(\d{1,2})\/(\d{4})/g,
  ];
  for (const p of patterns) {
    let m: RegExpExecArray | null;
    while ((m = p.exec(text)) !== null) {
      const iso = parseDate(m[0]);
      if (iso) results.push({ text: m[0], iso });
    }
  }
  return results;
}

// ============================================================
// PARTY EXTRACTION
// ============================================================
function extractParties(text: string): Party[] {
  const parties: Party[] = [];
  // Pattern: "by and between X, a [state] [entity] ... and Y, a [state] [entity]"
  const betweenMatch = text.match(
    /by and between\s+([A-Z][A-Za-z0-9\s,&.\-]+?),\s+a\s+([A-Za-z\s]+?)\s+(?:corporation|company|LLC|Inc\.?|Ltd\.?|limited liability company|partnership)\s*(?:with offices at\s+([^,\n]+?))?\s*\(?"?([^"\(\)]+?)"?\)\s*,?\s*and\s+([A-Z][A-Za-z0-9\s,&.\-]+?),\s+a\s+([A-Za-z\s]+?)\s+(?:corporation|company|LLC|Inc\.?|Ltd\.?|limited liability company|partnership)/i,
  );
  if (betweenMatch) {
    parties.push({
      name: betweenMatch[1].trim(),
      role: betweenMatch[4]?.trim() || "Party A",
      address: betweenMatch[3]?.trim(),
    });
    parties.push({
      name: betweenMatch[5].trim(),
      role: betweenMatch[5]?.trim() ? "Party B" : "Party B",
    });
  }

  // Pattern: "(the "Company" / "Provider" / "Client")"
  const definedRoles = text.matchAll(/\(the\s+"([^"]+)"\)/g);
  for (const m of definedRoles) {
    const role = m[1];
    // Find the entity defined just before this
    const idx = m.index ?? 0;
    const before = text.slice(Math.max(0, idx - 120), idx);
    const nameMatch = before.match(/([A-Z][A-Za-z0-9]+(?:\s+[A-Z][A-Za-z0-9]+){0,4})\s*$/);
    if (nameMatch) {
      const name = nameMatch[1].trim();
      if (!parties.some(p => p.name === name)) {
        parties.push({ name, role });
      }
    }
  }

  // Fallback: look for "By: Name, Title" lines
  const signers = text.matchAll(/By:\s*([A-Z][A-Za-z\s.]+?)(?:,|\s{2,})\s*([A-Z][a-zA-Z\s]+?)(?:\n|$)/g);
  for (const s of signers) {
    const name = s[1].trim();
    const title = s[2].trim();
    if (!parties.some(p => p.name.includes(name) || name.includes(p.name))) {
      parties.push({ name, role: title });
    }
  }

  // Email extraction
  const emails = text.matchAll(/([\w.+-]+@[\w-]+\.[\w.-]+)/g);
  const emailList = Array.from(emails).map(m => m[1]);

  // Attach emails to parties if a name match is found nearby
  parties.forEach((p, i) => {
    if (emailList[i]) p.email = emailList[i];
  });

  return parties.slice(0, 6);
}

// ============================================================
// DATE LABELS EXTRACTION
// ============================================================
function extractLabeledDate(text: string, labels: string[]): string | undefined {
  for (const label of labels) {
    const re = new RegExp(`${label}[\\s:]*(${MONTHS}\\s+\\d{1,4}(?:st|nd|rd|th)?,?\\s+\\d{4}|\\d{1,2}[/-]\\d{1,2}[/-]\\d{2,4}|\\d{4}-\\d{2}-\\d{2})`, "i");
    const m = text.match(re);
    if (m) {
      const iso = parseDate(m[1]);
      if (iso) return iso;
    }
  }
  return undefined;
}

function extractNoticePeriod(text: string): number | undefined {
  const patterns = [
    /(\d+)\s*(?:calendar\s+)?days?\s*(?:written\s+)?notice/i,
    /notice\s*(?:period\s*)?(?:of\s*)?(\d+)\s*(?:calendar\s+)?days?/i,
    /(\d+)\s*(?:business\s+)?days?\s*(?:prior\s+)?(?:written\s+)?notice/i,
  ];
  for (const p of patterns) {
    const m = text.match(p);
    if (m) return parseInt(m[1]);
  }
  return undefined;
}

// ============================================================
// OBLIGATION EXTRACTION
// ============================================================
function extractObligations(text: string, contractId: string): Omit<Obligation, "id" | "contractId" | "createdAt" | "updatedAt">[] {
  const obligations: Omit<Obligation, "id" | "contractId" | "createdAt" | "updatedAt">[] = [];
  const sections = text.split(/\n\s*\d+\.\s+/).filter(s => s.trim().length > 20);

  for (const section of sections) {
    const title = section.split(/[.\n]/)[0].trim().toUpperCase();
    const body = section.trim();

    // Payment obligations
    if (/PAYMENT|COMPENSATION|RENT|FEE|INVOICE|SALARY/i.test(title) || /shall pay|payment terms|payable/i.test(body)) {
      const amount = body.match(/\$[\d,]+(?:\.\d+)?/)?.[0];
      const due = findDates(body)[0];
      const period = body.match(/within\s+(\d+)\s+days?/i)?.[1];
      obligations.push({
        title: `Payment Obligation — ${title}`,
        description: amount
          ? `Pay ${amount}${period ? ` within ${period} days of invoice` : ""}.`
          : body.slice(0, 200),
        type: "payment",
        dueDate: due?.iso,
        reminderDate: due ? new Date(new Date(due.iso).getTime() - 7 * 24 * 60 * 60 * 1000).toISOString() : undefined,
        priority: "high",
        status: "pending",
        isContinuous: /monthly|annual|quarterly|each year|per month/i.test(body),
        penalty: body.match(/interest at\s+([\d.]+%)/i)?.[0],
      });
    }

    // Deliverables
    if (/DELIVER|DELIVERABLE|MILESTONE|PHASE|SCHEDULE/i.test(title) || /shall deliver|deliverables?/i.test(body)) {
      const dueDates = findDates(body);
      const phaseMatch = body.match(/Phase\s*\d+[^:]*:\s*([^—\n]+?)(?:—|Due)\s*([^,\n]+)/i);
      if (phaseMatch) {
        const dIso = parseDate(phaseMatch[2]);
        obligations.push({
          title: `Deliverable: ${phaseMatch[1].trim()}`,
          description: body.slice(0, 220),
          type: "delivery",
          dueDate: dIso,
          reminderDate: dIso ? new Date(new Date(dIso).getTime() - 14 * 24 * 60 * 60 * 1000).toISOString() : undefined,
          priority: "high",
          status: "pending",
          isContinuous: false,
        });
      } else if (dueDates[0]) {
        obligations.push({
          title: `Deliverable — ${title}`,
          description: body.slice(0, 220),
          type: "delivery",
          dueDate: dueDates[0].iso,
          reminderDate: new Date(new Date(dueDates[0].iso).getTime() - 14 * 24 * 60 * 60 * 1000).toISOString(),
          priority: "medium",
          status: "pending",
          isContinuous: false,
        });
      }
    }

    // Notice obligations
    if (/NOTICE|NOTIFICATION/i.test(title) || /written notice|notice period/i.test(body)) {
      const days = extractNoticePeriod(body);
      obligations.push({
        title: `Notice Obligation — ${title}`,
        description: `Provide ${days ?? "written"} notice as specified.`,
        type: "notice",
        priority: "medium",
        status: "pending",
        isContinuous: true,
        triggerEvent: /renewal|non-renewal|termination/i.test(body) ? "Renewal/Termination decision" : undefined,
      });
    }

    // Compliance obligations
    if (/COMPLIANCE|REGULATORY|GDPR|CCPA|HIPAA|SOC|ISO|ADA/i.test(title) || /shall comply|compliance with/i.test(body)) {
      obligations.push({
        title: `Compliance Obligation — ${title}`,
        description: body.slice(0, 220),
        type: "compliance",
        priority: "high",
        status: "pending",
        isContinuous: true,
      });
    }

    // Insurance obligations
    if (/INSURANCE|COVERAGE/i.test(title) || /shall maintain.*insurance/i.test(body)) {
      const coverage = body.match(/\$[\d,]+(?:\.\d+)?(?:\s*(?:per\s+occurrence|aggregate))?/g)?.join("; ");
      obligations.push({
        title: `Insurance Obligation — ${title}`,
        description: `Maintain insurance coverage${coverage ? `: ${coverage}` : ""}.`,
        type: "compliance",
        priority: "medium",
        status: "pending",
        isContinuous: true,
      });
    }

    // Renewal obligations
    if (/RENEWAL|RENEW/i.test(title)) {
      const days = body.match(/(\d+)\s+days?/i)?.[1];
      obligations.push({
        title: `Renewal Decision — ${title}`,
        description: body.slice(0, 220),
        type: "renewal",
        priority: "high",
        status: "pending",
        isContinuous: false,
        triggerEvent: "Prior to term expiration",
        dueDate: undefined,
      });
    }

    // Termination
    if (/TERMINATION|TERMINATE/i.test(title)) {
      obligations.push({
        title: `Termination Conditions — ${title}`,
        description: body.slice(0, 220),
        type: "termination",
        priority: "medium",
        status: "pending",
        isContinuous: false,
        triggerEvent: "Material breach or end of term",
      });
    }

    // Continuous obligations (security, maintenance, etc.)
    if (/CONTINUOUS|ONGOING|MAINTAIN|24\/7|QUARTERLY|ANNUAL/i.test(title) || /throughout the term|continuous/i.test(body)) {
      if (!obligations.some(o => o.title.includes(title))) {
        obligations.push({
          title: `Continuous Obligation — ${title}`,
          description: body.slice(0, 220),
          type: "continuous",
          priority: "medium",
          status: "pending",
          isContinuous: true,
        });
      }
    }

    // Penalties
    if (/PENALT|LIQUIDATED DAMAGES|SERVICE CREDIT/i.test(title) || /penalty|liquidated damages/i.test(body)) {
      const amount = body.match(/\$[\d,]+(?:\.\d+)?(?:\s*(?:per|of|capped at)[^.\n]+)?/i)?.[0];
      obligations.push({
        title: `Penalty Exposure — ${title}`,
        description: amount ? `Potential penalty: ${amount}.` : body.slice(0, 220),
        type: "event",
        priority: "critical",
        status: "pending",
        isContinuous: false,
        penalty: amount,
        triggerEvent: "Breach or SLA violation",
      });
    }
  }

  return obligations.slice(0, 12);
}

// ============================================================
// CLAUSE EXTRACTION
// ============================================================
function extractClauses(text: string): Clause[] {
  const clauses: Clause[] = [];
  const sectionPattern = /(?:^|\n)\s*\d+\.\s+([A-Z][A-Z\s,\-]+?)\.\s*\n([\s\S]*?)(?=\n\s*\d+\.\s+[A-Z]|\n\n\n|$)/g;
  let m: RegExpExecArray | null;
  while ((m = sectionPattern.exec(text)) !== null) {
    const title = m[1].trim();
    const body = m[2].trim().slice(0, 300);
    const lowerTitle = title.toLowerCase();
    let category = "general";
    let severity: RiskLevel | undefined;
    if (/confidential|non-disclosure|nda/i.test(lowerTitle)) { category = "confidentiality"; severity = "high"; }
    else if (/terminat/i.test(lowerTitle)) { category = "termination"; severity = "high"; }
    else if (/renew/i.test(lowerTitle)) { category = "renewal"; severity = "medium"; }
    else if (/penalt|liquidated|damages/i.test(lowerTitle)) { category = "penalty"; severity = "critical"; }
    else if (/insur/i.test(lowerTitle)) { category = "insurance"; severity = "medium"; }
    else if (/indemnif/i.test(lowerTitle)) { category = "liability"; severity = "high"; }
    else if (/intellectual property|\bip\b|inventions/i.test(lowerTitle)) { category = "ip"; severity = "high"; }
    else if (/governing law|jurisdiction/i.test(lowerTitle)) { category = "governing_law"; severity = "low"; }
    else if (/force majeure/i.test(lowerTitle)) { category = "force_majeure"; severity = "low"; }
    else if (/compliance/i.test(lowerTitle)) { category = "compliance"; severity = "medium"; }
    if (category !== "general" || body.length > 50) {
      clauses.push({ title, category, excerpt: body, severity });
    }
  }
  return clauses.slice(0, 12);
}

// ============================================================
// CONTRACT TYPE DETECTION
// ============================================================
function detectContractType(text: string, fileName?: string): string {
  const t = text.toLowerCase();
  const fn = (fileName || "").toLowerCase();
  if (/non-disclosure|confidentiality agreement|\bnda\b/.test(t) || fn.includes("nda")) return "NDA";
  if (/master services agreement|\bmsa\b/.test(t)) return "MSA";
  if (/statement of work|\bsow\b/.test(t)) return "SOW";
  if (/employment agreement|executive employment/.test(t)) return "Employment";
  if (/lease agreement|commercial lease/.test(t)) return "Lease";
  if (/license agreement|software license/.test(t)) return "License";
  if (/vendor agreement|supplier agreement/.test(t)) return "Vendor";
  if (/partnership agreement|joint venture/.test(t)) return "Partnership";
  if (/terms of service|terms and conditions/.test(t)) return "ToS";
  if (/privacy policy/.test(t)) return "Privacy Policy";
  return "Contract";
}

// ============================================================
// RISK SCORING
// ============================================================
function computeRisk(text: string, obligations: Omit<Obligation, "id" | "contractId" | "createdAt" | "updatedAt">[], clauses: Clause[]): { score: number; level: RiskLevel } {
  let score = 30; // baseline
  // Critical clauses
  if (clauses.some(c => c.category === "penalty")) score += 20;
  if (clauses.some(c => c.category === "termination")) score += 10;
  if (clauses.some(c => c.category === "liability")) score += 12;
  if (clauses.some(c => c.category === "ip")) score += 8;
  // Penalties mentioned
  const penaltyMatches = text.match(/\$[\d,]+(?:\.\d+)?\s*(?:per|capped at|in damages|liquidated)/gi);
  if (penaltyMatches) score += Math.min(15, penaltyMatches.length * 5);
  // Compliance requirements
  if (/GDPR|CCPA|HIPAA|SOC\s*2|ISO\s*27001/i.test(text)) score += 8;
  // Long term
  if (/\b(?:5|five|10|ten)\s*year/i.test(text)) score += 6;
  // Auto-renewal
  if (/automatically renew/i.test(text)) score += 8;
  // High-priority obligations
  const criticalCount = obligations.filter(o => o.priority === "critical").length;
  score += criticalCount * 6;
  // Cap
  score = Math.min(98, Math.max(8, score));
  let level: RiskLevel = "low";
  if (score >= 75) level = "critical";
  else if (score >= 55) level = "high";
  else if (score >= 35) level = "medium";
  return { score, level };
}

// ============================================================
// AI SUMMARY GENERATION
// ============================================================
function generateSummary(
  contractType: string,
  parties: Party[],
  obligations: Omit<Obligation, "id" | "contractId" | "createdAt" | "updatedAt">[],
  riskScore: number,
  effectiveDate?: string,
  expiryDate?: string,
): string {
  const partyNames = parties.slice(0, 3).map(p => p.name).join(", ") || "the involved parties";
  const oblCount = obligations.length;
  const criticalCount = obligations.filter(o => o.priority === "critical").length;
  const continuousCount = obligations.filter(o => o.isContinuous).length;
  const dateRange = effectiveDate && expiryDate
    ? `effective ${new Date(effectiveDate).toLocaleDateString()} through ${new Date(expiryDate).toLocaleDateString()}`
    : "with dates extracted from the document";
  return `This ${contractType} agreement is between ${partyNames}, ${dateRange}. The AI engine identified ${oblCount} obligation${oblCount === 1 ? "" : "s"}, including ${criticalCount} critical item${criticalCount === 1 ? "" : "s"} and ${continuousCount} continuous obligation${continuousCount === 1 ? "" : "s"}. The overall risk score is ${riskScore}/100 (${riskScore >= 75 ? "critical" : riskScore >= 55 ? "high" : riskScore >= 35 ? "medium" : "low"}). Key action items include calendar reminders for renewal decisions, payment deadlines, and compliance certifications. This summary is informational only and does not constitute legal advice.`;
}

// ============================================================
// MAIN EXTRACTION FUNCTION
// ============================================================
export function extractContractData(rawText: string, fileName?: string): AiExtractionResult {
  const contractType = detectContractType(rawText, fileName);
  const parties = extractParties(rawText);
  const effectiveDate = extractLabeledDate(rawText, ["Effective Date", "made as of", "entered into as of", "commences? on"]);
  const expiryDate = extractLabeledDate(rawText, ["expir(?:e|y|ation)", "shall expire", "end on", "ending"]);
  const renewalDate = extractLabeledDate(rawText, ["renewal date", "shall renew"]);
  const noticePeriodDays = extractNoticePeriod(rawText);

  const obligations = extractObligations(rawText, "");
  const clauses = extractClauses(rawText);
  const { score, level } = computeRisk(rawText, obligations, clauses);
  const aiSummary = generateSummary(contractType, parties, obligations, score, effectiveDate, expiryDate);

  // Detect renewal type
  let renewalType: "auto" | "manual" | "none" = "none";
  if (/automatically renew/i.test(rawText)) renewalType = "auto";
  else if (renewalDate || /option to renew/i.test(rawText)) renewalType = "manual";

  // Extract penalty / insurance / compliance summary
  const penaltyInfo = clauses.find(c => c.category === "penalty")?.excerpt;
  const insuranceReq = clauses.find(c => c.category === "insurance")?.excerpt;
  const complianceReq = clauses.find(c => c.category === "compliance")?.excerpt;

  return {
    contractType,
    parties,
    effectiveDate,
    expiryDate,
    renewalDate,
    noticePeriodDays,
    obligations,
    clauses,
    penaltyInfo,
    insuranceReq,
    complianceReq,
    riskLevel: level,
    riskScore: score,
    aiSummary,
    renewalType,
  };
}

// ============================================================
// HELPER: Generate full Contract object from extraction
// ============================================================
export function buildContractFromExtraction(
  extraction: AiExtractionResult,
  fileName: string,
  fileSize: number,
  mimeType: string,
  rawText: string,
  userId: string,
  title?: string,
): { contract: import("./types").Contract; obligations: Obligation[] } {
  const now = new Date().toISOString();
  const contractId = generateId("con");
  const contract: import("./types").Contract = {
    id: contractId,
    userId,
    title: title || fileName.replace(/\.[^.]+$/, ""),
    contractType: extraction.contractType,
    fileName,
    fileSize,
    mimeType,
    rawText,
    status: "active",
    riskLevel: extraction.riskLevel,
    riskScore: extraction.riskScore,
    aiSummary: extraction.aiSummary,
    effectiveDate: extraction.effectiveDate,
    expiryDate: extraction.expiryDate,
    renewalDate: extraction.renewalDate,
    noticePeriodDays: extraction.noticePeriodDays,
    parties: extraction.parties,
    clauses: extraction.clauses,
    penaltyInfo: extraction.penaltyInfo,
    insuranceReq: extraction.insuranceReq,
    complianceReq: extraction.complianceReq,
    renewalType: extraction.renewalType,
    createdAt: now,
    updatedAt: now,
  };
  const obligations: Obligation[] = extraction.obligations.map((o) => ({
    ...o,
    id: generateId("obl"),
    contractId,
    createdAt: now,
    updatedAt: now,
  }));
  return { contract, obligations };
}
