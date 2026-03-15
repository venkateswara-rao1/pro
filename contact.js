// =============================================================================
// /api/contact.js — Vercel Serverless Function for KPB Contact Form
// =============================================================================
// HOW IT WORKS:
//   - Receives a POST request from the contact form on index.html
//   - Parses the JSON body (name, phone, service, message)
//   - Logs the lead to the console (visible in Vercel's Function Logs dashboard)
//   - Returns a JSON success/error response back to the browser
//
// ZERO COST TO RUN:
//   - No paid services needed. Console logging is free on all Vercel plans.
//   - Vercel's free hobby plan includes 100,000 serverless function invocations/month.
//
// ADDING EMAIL NOTIFICATIONS (optional — pick one):
// -----------------------------------------------------------------------------
// OPTION A — Resend (recommended, free up to 3,000 emails/month):
//   1. Sign up at https://resend.com and get an API key
//   2. Run: npm install resend
//   3. In Vercel dashboard → Settings → Environment Variables, add:
//        RESEND_API_KEY = re_xxxxxxxxxxxx
//   4. Uncomment the Resend block below and fill in your email address
//
// OPTION B — SendGrid (free up to 100 emails/day):
//   1. Sign up at https://sendgrid.com and get an API key
//   2. Run: npm install @sendgrid/mail
//   3. In Vercel dashboard → Settings → Environment Variables, add:
//        SENDGRID_API_KEY = SG.xxxxxxxxxxxx
//   4. Uncomment the SendGrid block below and fill in your email address
// =============================================================================

export default async function handler(req, res) {
  // ── Only allow POST requests ──────────────────────────────────────────────
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  try {
    // ── Parse incoming form data ───────────────────────────────────────────
    const { name, phone, service, message } = req.body;

    // ── Basic validation ───────────────────────────────────────────────────
    if (!name || !phone || !service) {
      return res.status(400).json({
        error: 'Missing required fields: name, phone, and service are required.',
      });
    }

    // ── Build a clean lead object ──────────────────────────────────────────
    const lead = {
      timestamp: new Date().toISOString(),
      name:      name.trim(),
      phone:     phone.trim(),
      service:   service.trim(),
      message:   message ? message.trim() : '(no message provided)',
    };

    // ── Log the lead to Vercel Function Logs ──────────────────────────────
    // View these in: Vercel Dashboard → Your Project → Functions → Logs
    console.log('==============================');
    console.log('📋 NEW LEAD — KPB Service Co.');
    console.log('==============================');
    console.log(`  Timestamp : ${lead.timestamp}`);
    console.log(`  Name      : ${lead.name}`);
    console.log(`  Phone     : ${lead.phone}`);
    console.log(`  Service   : ${lead.service}`);
    console.log(`  Message   : ${lead.message}`);
    console.log('==============================');

    // ── OPTION A: Send email via Resend ───────────────────────────────────
    const { Resend } = await import('resend');
    const resend = new Resend(process.env.RESEND_API_KEY);
    await resend.emails.send({
      from:    'KPB Website <noreply@vbattas.in>',
      to:      'bvenkateswararao410@gmail.com',
      subject: `New Lead: ${lead.service} — ${lead.name}`,
      text: `
New lead from KPB website:

Name:    ${lead.name}
Phone:   ${lead.phone}
Service: ${lead.service}
Message: ${lead.message}

Received: ${lead.timestamp}
      `.trim(),
    });

    // ── Return success to the browser ─────────────────────────────────────
    return res.status(200).json({
      success: true,
      message: 'Your message was received. We\'ll be in touch soon!',
    });

  } catch (err) {
    // Log the error for debugging in Vercel Function Logs
    console.error('Contact form error:', err);

    return res.status(500).json({
      error: 'Internal server error. Please try again or call us directly.',
    });
  }
}
