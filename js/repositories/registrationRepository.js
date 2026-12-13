import {
  isSqliteActive,
  isSupabaseActive,
  executeSql,
  queryOne,
  queryAll,
  persistDatabase,
  getFallbackStore,
} from '../db/sqlite.js';
import { submitRegistrationToSupabase } from '../db/supabaseClient.js';
import { generateDemoId } from '../utils/format.js';

export const registrationRepository = {
  async createRegistration(payload) {
    const registrationId = payload.id || generateDemoId('VJ-DEMO');
    const createdAt = payload.createdAt || new Date().toISOString();
    const totalVnd = Math.round(
      payload.items.reduce(
        (sum, item) =>
          sum + Math.round(Number(item.unitPriceVnd) || 0) * Math.max(1, Number(item.quantity) || 1),
        0
      )
    );

    const record = {
      id: registrationId,
      customer_name: payload.customerName.trim(),
      customer_email: payload.customerEmail.trim(),
      customer_phone: payload.customerPhone.trim(),
      note: (payload.note || '').trim(),
      total_vnd: totalVnd,
      created_at: createdAt,
      email_status: payload.emailStatus || 'not_configured',
    };

    const items = payload.items.map((item, idx) => ({
      id: `${registrationId}-ITEM-${idx + 1}`,
      registration_id: registrationId,
      item_type: item.itemType,
      source_item_id: item.sourceItemId,
      item_name: item.title,
      item_details: item.detailsSummary || '',
      quantity: Math.max(1, Number(item.quantity) || 1),
      unit_price_vnd: Math.round(Number(item.unitPriceVnd) || 0),
    }));

    let syncedToSupabase = false;

    if (isSupabaseActive()) {
      const rpcResult = await submitRegistrationToSupabase(record, items);
      if (rpcResult && rpcResult.total_vnd !== undefined) {
        record.total_vnd = Math.round(Number(rpcResult.total_vnd));
      }
      if (rpcResult && rpcResult.created_at) {
        record.created_at = rpcResult.created_at;
      }
      syncedToSupabase = true;

      // Also save in local browser cache so recent registrations remain visible to this user
      const store = getFallbackStore();
      store.registrations.unshift({ ...record, items, synced_to_supabase: true });
      await persistDatabase();
      return { ...record, items, synced_to_supabase: syncedToSupabase };
    }

    if (isSqliteActive()) {
      executeSql(
        `INSERT INTO registrations
          (id, customer_name, customer_email, customer_phone, note, total_vnd, created_at, email_status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          record.id,
          record.customer_name,
          record.customer_email,
          record.customer_phone,
          record.note,
          record.total_vnd,
          record.created_at,
          record.email_status,
        ]
      );

      for (const item of items) {
        executeSql(
          `INSERT INTO registration_items
            (id, registration_id, item_type, source_item_id, item_name, item_details, quantity, unit_price_vnd)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            item.id,
            item.registration_id,
            item.item_type,
            item.source_item_id,
            item.item_name,
            item.item_details,
            item.quantity,
            item.unit_price_vnd,
          ]
        );
      }
    } else {
      const store = getFallbackStore();
      store.registrations.unshift({ ...record, items, synced_to_supabase: false });
    }

    await persistDatabase();
    return { ...record, items, synced_to_supabase: syncedToSupabase };
  },

  getRegistrationById(id) {
    if (!id) return null;
    if (isSqliteActive()) {
      const reg = queryOne('SELECT * FROM registrations WHERE id = ?', [id]);
      if (!reg) return null;
      const items = queryAll('SELECT * FROM registration_items WHERE registration_id = ?', [id]);
      return { ...reg, items };
    }
    const store = getFallbackStore();
    return (store?.registrations || []).find((r) => r.id === id) || null;
  },

  getAllRegistrations() {
    if (isSqliteActive()) {
      const regs = queryAll('SELECT * FROM registrations ORDER BY created_at DESC LIMIT 20');
      return regs.map((reg) => ({
        ...reg,
        items: queryAll('SELECT * FROM registration_items WHERE registration_id = ?', [reg.id]),
      }));
    }
    const store = getFallbackStore();
    return [...(store?.registrations || [])];
  },
};
