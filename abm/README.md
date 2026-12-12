# ABM — AI Business Manager (Version 1 prototype)

A 23 Team product. Interactive prototype: open `index.html` in a browser (no build step).

- Flow: industry selection (Food & Beverage live, 4 Coming Soon) → 4-step onboarding → preparation screen → personalised demo.
- Five destinations: General · Operations · **AI Chatbot (middle)** · Customers · Staff. Bottom bar on mobile, icon rail on tablet, sidebar on desktop.
- Brand: Milk White `#FDF9F6`, Deep Navy `#012136`, Turquoise `#00FFEF`. Logo files in `assets/` (cut from the approved logo; plus a light version and an app icon).
- All figures are sample data; nothing is sent to suppliers, Google, Meta or payroll.

## Code
- `js/data/catalog.js`: industries, the 6 establishment types (menus, recipes, ingredients, suppliers, roles, review themes), countries/currencies. New industries or types are added here.
- `js/data/generate.js`: builds one workspace's demo data from the onboarding profile (replace with API calls per tenant later).
- `js/core.js`: helpers, icons, SVG charts, sheets, toasts. `js/app.js`: shell, routing (`#general`, `#operations-inventory`…), approvals, notifications.
- `js/views/*.js`: one file per department + `chat.js` (rule-based simulated assistant with follow-up context; `ABM.ai.ask()` is where a real AI service plugs in).
