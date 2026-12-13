# SIGMA frontend refresh

## What changes
- Build a consistent dark glass visual system with violet/cyan accents, stronger typography, polished buttons, inputs, focus states, and subtle motion.
- Refine the shared header, bottom navigation, search, menu, stream cards, creator cards, and empty states without changing routes or data behavior.
- Recompose Discover and Live with clearer hierarchy, useful actions, responsive spacing, and no duplicated empty sections or invented content.
- Give sign-in/create-account a modern responsive split layout while preserving the existing authentication flow.
- Refresh page metadata and verify desktop/mobile navigation, search, buttons, authentication layout, and real-data rendering.

## Technical approach
- Extend semantic tokens in `src/index.css` and `tailwind.config.ts`; keep colors centralized and support light/dark themes.
- Update shared Sigma and shadcn primitives first so the improvement carries across existing screens.
- Keep all current React routes, Lovable Cloud queries, authentication, settings, and streaming logic intact.
- Use Playwright against the running preview for visual and interaction checks, then review build output.

## Out of scope
- No backend schema changes, new payment features, fabricated activity, viewer counts, or sample streams.
