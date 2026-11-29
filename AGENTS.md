<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application architecture
- Shared inventory uses Lovable Cloud Auth, private photo storage, and authenticated server functions so stock and photo permissions are enforced on shared data rather than trusted browser state.
- Weekly inventory summaries are built by a shared server helper, run weekly by a managed schedule on /api/public/jobs/weekly-inventory-summary (skips if one exists within 6 days) and on demand by admins, and stored in inventory_weekly_summaries.
- Work tasks (schedule/deadlines) are read and written from the browser client under RLS: all employees view/add/edit, only creator or admin deletes; deadline rules live in src/lib/task-deadline.ts using KST dates.
- Public mall (이디씨드론몰) lives at / (shop), /product/$id and /company; the shared parts inventory is the signed-in admin area at /admin, so customers land on the store.
- Mall customers sign up at /login with account_type=customer metadata; handle_new_user gives them no user_roles row, and /_authenticated requires a user_roles row, so customers never reach staff/admin pages.
- Shop product price/hidden/sold-out overrides live in shop_product_settings (public read, admin write) and are applied over static product data via applySettings; admins edit them at /mall-admin.
- Product detail content and Product/Breadcrumb structured data share src/lib/product-detail.ts; derive each item from its own catalog/source, label demo data and exclude it from indexing, and omit real Offer markup while checkout is simulated to avoid misleading crawlers.
- Keep uploaded detail photos and source-specific FAQs in the product detail catalog keyed by the exact listing ID; duplicate model names do not establish identical contents or compatibility.
- Bulk-purchase guidance uses a public route with a client-only consultation draft copied by the visitor; it must not claim a submission or persist contact details without a real submission flow.
- Use the shared Embla carousel for home promotion and popular-product slides, pause autoplay during interaction and reduced motion, pause product autoplay off-screen, and open the same coupon dialog through the site shell context for both fixed and inline coupon actions.
- Product browsing lives at /products with validated category, query, sort and page search parameters; use one shared ProductCard across home collections and the catalog to keep purchase states consistent.
- Public quotations are browser-only drafts using current visible, available store listings; snapshot prices on generation, validate calculations in the shared quotation helper, and never imply submission or approved tax/shipping terms, to avoid unauthorized offers and storing customer details.
