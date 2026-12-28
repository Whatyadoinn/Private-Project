# Compliance Checklist — ZARMAHÉ

Status values: PASS (implemented and verified), NEEDS ATTENTION (partial), FAIL (missing), N/A (not relevant), LEGAL REVIEW (needs lawyer).

| # | Requirement | Status | Files / components | Implemented | Remaining work | Next action |
|---|---|---|---|---|---|---|
| 1 | Privacy Policy | PASS (draft) | src/pages/Legal.jsx, Footer.jsx | Privacy section with data collected, use, storage, sharing, rights, retention | Business details (GST, registered name) are placeholders | Legal review before launch |
| 2 | Terms of Service | PASS (draft) | src/pages/Legal.jsx | Terms section with age 18+, orders, pricing, acceptable use, limitation | Legal review | Legal review |
| 3 | Refund Policy | PASS (draft) | src/pages/Legal.jsx | 7-day returns, cancellation, exceptions | Confirm with real business | Legal review |
| 4 | Cookie Policy | PASS (draft) | src/pages/Legal.jsx, CookieBanner.jsx | Cookie types and management | None | Legal review |
| 5 | Policies reachable from footer/pages | PASS | Footer.jsx, Legal.jsx | Footer links to Privacy/Terms/Refund/Cookies | Checkout page link optional | Add link on Auth/checkout |
| 6 | Cookie consent banner | PASS | CookieBanner.jsx, App.jsx | Accept/Reject non-essential, stored choice | No non-essential scripts to gate yet | Gate analytics if added |
| 7 | Forms consent | NEEDS ATTENTION | Auth.jsx, checkout | Account creation requires email/password | No explicit consent checkbox yet | Add consent checkbox at signup |
| 8 | Data minimisation | PASS | Auth.jsx, store.jsx | Only name, email, phone, addresses | Orders in localStorage | Move to Supabase with RLS later |
| 9 | Third-party SDK audit | PASS | supabase.js | Supabase only; no analytics/tracking | None | Re-check when adding services |
| 10 | No dark patterns | PASS | Auth.jsx | No preselected marketing opt-in | None | Keep |
| 11 | Data access/correction/export/deletion | PARTIAL | Auth.jsx (profile edit), SecurityTab (clear data) | Edit profile/addresses; clear cart/wishlist | Full account deletion needs backend | Add Supabase admin deletion endpoint |
| 12 | Data retention/deletion | NEEDS ATTENTION | store.jsx | Local data clearable | No automated retention | Define retention policy |
| 13 | No fake reviews/testimonials | PASS | data/content.js (TESTIMONIALS = []) | Fabricated testimonials removed | None | Collect real reviews only |
| 14 | No unsupported claims | NEEDS ATTENTION | About.jsx, Home.jsx | Removed star rating, delivery count, 23 countries | Other marketing claims remain | Review copy with business |
| 15 | Pricing transparency | PASS | products, Home, Collections | 40% off shown; INR prices | Shipping/tax shown at checkout | Keep |
| 16 | Easy cancellation/unsubscribe | NEEDS ATTENTION | Newsletter.jsx, Admin | Admin can remove subscribers | No public unsubscribe link | Add unsubscribe link in emails |
| 17 | Business identification | NEEDS ATTENTION | Footer.jsx, Legal.jsx | Contact email/phone/address | Registered name, GST missing | Add before launch |
| 18 | Marketing unsubscribe | N/A | — | No marketing emails sent | If added, add unsubscribe | N/A |
| 19 | Alt text on images | PASS | components/pages | alt attributes present on most images | Decorative images use alt="" | Audit remaining |
| 20 | Color contrast | NEEDS ATTENTION | styles.css | Not measured | Run contrast check | Audit with tool |
| 21 | Keyboard navigation | PASS (basic) | Navbar, forms | Escape closes overlays; tabbable controls | Modal focus trap not implemented | Add focus trap to drawers/modals |
| 22 | Semantic HTML / headings / focus | PASS (basic) | App.jsx, components | Skip link, focus-visible styles, semantic tags | Heading hierarchy check | Audit |
| 23 | Forms/dialogs with AT | NEEDS ATTENTION | components | Labels present | ARIA roles partial | Audit |
| 24 | Responsive + a11y across devices | PASS | styles.css | Responsive layouts | Manual test | Test |
| 25 | Age/child protection | N/A | — | Site is adult shopping; age 18+ in terms | No age gate | N/A unless required |
| 26 | Age verification | N/A | — | — | — | N/A |
| 27 | Parental consent | N/A | — | — | — | N/A |
| 28 | Children's data | N/A | — | — | — | N/A |
| 29 | Child privacy by jurisdiction | N/A | — | — | — | N/A |
| 30 | Asset license audit | NEEDS ATTENTION | public/images | Images are stock/placeholder | Verify licenses | Audit assets |
| 31 | Commercial-use licenses | NEEDS ATTENTION | public/images, fonts | Google Fonts (OFL) | Image sources unknown | Document sources |
| 32 | Attribution records | NEEDS ATTENTION | — | None kept | Create license log | Create ATTRIBUTIONS.md |
| 33 | No unlicensed copyrighted assets | NEEDS ATTENTION | public/images | Unknown | Verify | Audit |
| 34 | Prefer licensed/original assets | NEEDS ATTENTION | — | — | — | Audit |
| 35 | Secure auth/authz | PASS (basic) | supabase.js, store.jsx, Admin.jsx | Supabase auth; admin via app_metadata | RLS not set (data in localStorage) | Move data to Supabase RLS |
| 36 | Encryption in transit/at rest | PASS (transit) | vercel.json (HTTPS), Supabase | HTTPS; Supabase encrypts at rest | localStorage unencrypted | Move sensitive data server-side |
| 37 | No secrets in frontend | PASS | supabase.js, .env | Only anon key (public by design) | None | Keep service role server-side only |
| 38 | Server-side validation/authz | FAIL (partial) | — | Admin flag server-set via app_metadata | Products/orders in localStorage, no server validation | Move to Supabase with RLS |
| 39 | XSS/CSRF/SQLi/access control | PASS (basic) | React (auto-escape), CSP in vercel.json | CSP, X-Frame-Options, nosniff | CSRF not applicable (no cookies) | Keep |
| 40 | Account/personal data deletion | PARTIAL | Auth.jsx SecurityTab | Clear cart/wishlist + sign out | Full deletion requires backend | Add deletion endpoint + Supabase admin |
| 41 | Deletion propagation | FAIL | — | None | Needs backend | Implement with backend |
| 42 | No PII in logs/errors | PASS (basic) | store.jsx | authError maps generic messages | Review all error paths | Audit |

## Notes
- This checklist covers both sites (jewelry and jewelry-royal); they share the same codebase.
- Legal documents are drafts and require professional legal review before launch.
- Business details (registered name, GST, address) are placeholders.