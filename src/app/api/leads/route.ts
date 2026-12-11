import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { appendPendingRecord, syncPendingRecords } from '@/lib/offlineSync';

let leadsTableInitialized = false;

async function ensureLeadsTable() {
  if (leadsTableInitialized) return;

  const createTableSql = `
    CREATE TABLE IF NOT EXISTS \`leads\` (
      \`id\` INT AUTO_INCREMENT PRIMARY KEY,
      \`type\` VARCHAR(50) NOT NULL DEFAULT 'contact',
      \`name\` VARCHAR(255) NULL,
      \`email\` VARCHAR(255) NOT NULL,
      \`phone\` VARCHAR(50) NULL,
      \`service\` VARCHAR(255) NULL,
      \`message\` TEXT NULL,
      \`page_url\` VARCHAR(512) NULL,
      \`created_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX \`idx_type\` (\`type\`),
      INDEX \`idx_created\` (\`created_at\`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `;

  await pool.query(createTableSql);
  leadsTableInitialized = true;
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { name, email, phone, service, message, type = 'contact', page_url } = body;

    // Email validation
    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json(
        { success: false, error: 'A valid email address is required.' },
        { status: 400 }
      );
    }

    const cleanLead = {
      type: String(type || 'contact').slice(0, 50),
      name: name ? String(name).slice(0, 255) : null,
      email: String(email).trim().toLowerCase().slice(0, 255),
      phone: phone ? String(phone).slice(0, 50) : null,
      service: service ? String(service).slice(0, 255) : null,
      message: message ? String(message).slice(0, 5000) : null,
      page_url: page_url ? String(page_url).slice(0, 512) : null,
    };

    // Attempt to persist to MySQL (and sync any previously offline leads first)
    let dbSaved = false;
    try {
      await ensureLeadsTable();
      await syncPendingRecords('leads-backup.jsonl', async (item) => {
        await pool.execute(
          `INSERT INTO \`leads\` (\`type\`, \`name\`, \`email\`, \`phone\`, \`service\`, \`message\`, \`page_url\`)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            item.type || 'contact',
            item.name || null,
            item.email,
            item.phone || null,
            item.service || null,
            item.message || null,
            item.page_url || null,
          ]
        );
      });
      await pool.execute(
        `INSERT INTO \`leads\` (\`type\`, \`name\`, \`email\`, \`phone\`, \`service\`, \`message\`, \`page_url\`)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          cleanLead.type,
          cleanLead.name,
          cleanLead.email,
          cleanLead.phone,
          cleanLead.service,
          cleanLead.message,
          cleanLead.page_url,
        ]
      );
      dbSaved = true;
    } catch (dbError) {
      console.error('Failed to save lead in MySQL, writing to persistent backup:', dbError);
    }

    // Always record to persistent backup file to guarantee zero data loss
    appendPendingRecord('leads-backup.jsonl', { ...cleanLead, db_saved: dbSaved });

    // Forward lead to Formspree so inquiries are delivered via email even if MySQL is down
    const formspreeUrl = process.env.FORMSPREE_ENDPOINT || 'https://formspree.io/f/xjyrykjk';
    try {
      await fetch(formspreeUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(cleanLead),
      });
    } catch (formspreeError) {
      console.error('Failed to forward lead to Formspree:', formspreeError);
    }

    return NextResponse.json({
      success: true,
      message: 'Thank you! Your inquiry has been received. Our team will get in touch shortly.',
    });
  } catch (error: any) {
    console.error('Error processing lead submission:', error);
    return NextResponse.json(
      { success: false, error: 'An unexpected error occurred. Please try again or reach us on WhatsApp.' },
      { status: 500 }
    );
  }
}
