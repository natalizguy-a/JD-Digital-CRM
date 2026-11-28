# Schema

leads(organization, segment, city, address, website, phone, source, need_signal, score 0–10, contact_*, stage, offer, value_usd, next_step, next_step_date, notes, osm_id); activities(lead_id, kind, summary, happened_at, follow_up_date); campaigns(name, channel, status, dates, budget_usd, spend_usd, leads_count); social_posts(platform, publish_date, topic, caption, status). Each has owner_id default auth.uid() and 4 RLS policies.

Source: supabase/migrations/ (this repository).
