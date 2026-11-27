/* ==========================================================================
   ARCADIA ADMIN: SETTINGS
   Paste your Supabase project values below (Supabase dashboard ->
   Project Settings -> API). The anon key is SAFE to put here: it is public
   by design, and the database security rules (RLS) are what protect your data.
   NEVER paste the "service_role" key in this file.

   Leave SUPABASE_URL empty to run in DEMO MODE (fake data stored only in your
   own browser, nothing is sent anywhere).
   ========================================================================== */
window.ADMIN_CONFIG = {
  SUPABASE_URL: 'https://pdrswbunmjcieqdpxdje.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_cDQ_yTxG2tE_KetYoLLWlg_owBx51BA',
  LOW_STOCK_THRESHOLD: 5,     // products at or below this stock show a warning
  PAGE_SIZE: 10,              // default rows per page
  IDLE_LOGOUT_MINUTES: 30     // auto sign-out after this much inactivity
};
