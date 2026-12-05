import 'server-only';
import type { LeadRecord } from '../leadsData';
import { env } from './http';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

async function sendMail(to: string, subject: string, html: string, replyTo?: string) {
  const key = env('RESEND_API_KEY');
  if (!key) return;
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      from: env('MAIL_FROM') ?? 'Huurbaken <noreply@huurbaken.example>',
      to,
      subject,
      html,
      reply_to: replyTo,
    }),
  });
  if (!res.ok) throw new Error(`resend ${res.status}`);
}

function teamEmail(lead: LeadRecord): { subject: string; html: string } {
  const rows = Object.entries({
    Type: lead.property_type,
    Adres: `${lead.postcode} ${lead.house_number} ${lead.city ?? ''}`,
    Eenheden: lead.units,
    Verhuurd: lead.occupancy,
    Waarde: lead.est_value ?? '—',
    Huur: lead.monthly_rent ?? '—',
    Termijn: lead.timeline ?? '—',
    Naam: `${lead.first_name} ${lead.last_name}`,
    Telefoon: lead.phone,
    Bellen: lead.contact_time,
    Bericht: lead.message ?? '—',
  })
    .map(([k, v]) => `<tr><td style="color:#50635d;padding:4px 16px 4px 0">${k}</td><td>${esc(String(v))}</td></tr>`)
    .join('');

  const priority = lead.units >= 5 || lead.timeline === 'asap' ? '[PRIO] ' : '';
  return {
    subject: `${priority}Nieuwe lead: ${lead.units}× ${lead.property_type}, ${lead.postcode}`,
    html: `<table style="font-family:sans-serif;font-size:14px">${rows}</table>`,
  };
}

function ownerEmail(lead: LeadRecord): { subject: string; html: string } {
  const nl = lead.locale === 'nl';
  return {
    subject: nl ? 'We hebben uw aanvraag ontvangen — Huurbaken' : 'We received your request — Huurbaken',
    html: `<div style="font-family:sans-serif;font-size:15px;color:#142b25;max-width:520px">
        <p>${nl ? 'Beste' : 'Dear'} ${esc(lead.first_name)},</p>
        <p>${nl ? 'Dank voor uw aanvraag. Een van onze aankopers belt u binnen één werkdag.' : 'Thank you for your request. One of our buyers will call you within one working day.'}</p>
        <p style="color:#50635d">Huurbaken GmbH · +31 30 207 41 90</p></div>`,
  };
}

/** Email the acquisitions team and confirm receipt to the owner. No-op without RESEND_API_KEY. */
export async function notifyNewLead(lead: LeadRecord): Promise<void> {
  const jobs: Promise<unknown>[] = [];
  const team = env('LEAD_NOTIFY_EMAIL');
  if (team) {
    const m = teamEmail(lead);
    jobs.push(sendMail(team, m.subject, m.html, lead.email));
  }
  const o = ownerEmail(lead);
  jobs.push(sendMail(lead.email, o.subject, o.html));

  const failed = (await Promise.allSettled(jobs)).filter((r) => r.status === 'rejected');
  if (failed.length) throw new Error(`${failed.length} email(s) failed`);
}
