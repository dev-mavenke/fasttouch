import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL);

export default async function handler(request, response) {
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return response.status(405).json({ error: 'Method not allowed' });
  }

  const {
    name, phone, girl, type, location, date, time,
    paymentReference, transactionId, amount,
  } = request.body ?? {};

  if (!name || !phone || !girl || !date || !time || !paymentReference) {
    return response.status(400).json({ error: 'Missing required booking details' });
  }

  try {
    const [booking] = await sql`
      INSERT INTO bookings (
        name, phone, girl, service_type, location, booking_date, booking_time,
        payment_reference, transaction_id, amount
      ) VALUES (
        ${name}, ${phone}, ${girl}, ${type}, ${location}, ${date}, ${time},
        ${paymentReference}, ${transactionId ?? null}, ${amount}
      )
      RETURNING id, payment_reference AS "paymentReference"
    `;

    return response.status(201).json({ booking });
  } catch (error) {
    console.error('Neon booking save failed:', error);
    return response.status(500).json({ error: 'Unable to save booking' });
  }
}
