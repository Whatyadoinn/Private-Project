import { Link } from "react-router-dom";
import Reveal from "../components/Reveal";

const SECTIONS = [
  { id: "privacy", title: "Privacy Policy" },
  { id: "terms", title: "Terms of Service" },
  { id: "refund", title: "Refund Policy" },
  { id: "cookies", title: "Cookie Policy" },
];

export default function Legal() {
  return (
    <div className="page">
      <div className="container">
        <div className="page-head">
          <div className="eyebrow">Legal</div>
          <h1>
            Policies and <em>terms</em>
          </h1>
          <p>
            These pages explain how ZARMAHÉ collects and uses information, the rules for using the site, and how
            refunds work. They are a draft and should be reviewed by a lawyer before launch.
          </p>
        </div>

        <nav className="legal-nav" aria-label="Policy sections">
          {SECTIONS.map((s) => (
            <a key={s.id} href={`#${s.id}`}>
              {s.title}
            </a>
          ))}
        </nav>

        <section id="privacy" className="legal-section">
          <h2>Privacy Policy</h2>
          <p>
            We collect only the information needed to run the shop and your account. This includes your name, email,
            phone number, delivery addresses, and order history. We also collect the items you place in your cart and
            wishlist while you browse.
          </p>
          <h3>Why we collect it</h3>
          <p>
            We use this information to create and manage your account, process and deliver orders, answer your
            questions, send order updates, and improve the site.
          </p>
          <h3>How it is stored</h3>
          <p>
            Sign-in is handled by Supabase. Your password is checked by Supabase and is never stored in this
            browser. Orders, products, and site content are stored in your browser (localStorage) in this version of
            the site. We do not sell your personal information.
          </p>
          <h3>Sharing</h3>
          <p>
            We may share information with service providers that help us run the site, such as Supabase for
            authentication. We do not share your information for advertising.
          </p>
          <h3>Your rights</h3>
          <p>
            You can ask to see, correct, export, or delete your personal data. Sign in to your account to edit your
            profile and addresses. To delete your account and all stored data, contact us at the email below. Some data
            may be kept where the law requires it.
          </p>
          <h3>Retention</h3>
          <p>
            We keep account and order data while your account is active and for as long as needed to meet legal and
            tax duties. You can ask for deletion at any time.
          </p>
        </section>

        <section id="terms" className="legal-section">
          <h2>Terms of Service</h2>
          <p>
            By using this site you agree to these terms. You must be at least 18 years old, or have a parent or
            guardian's consent, to create an account and place an order. You agree to give accurate information when
            you register and check out.
          </p>
          <h3>Orders and pricing</h3>
          <p>
            Prices are shown in Indian Rupees (INR). All prices include a 40% discount unless stated otherwise. We
            may change prices at any time. An order is confirmed only after you receive an order confirmation.
          </p>
          <h3>Acceptable use</h3>
          <p>
            You may not use the site to break the law, harm others, or attempt to access accounts or data that are not
            yours. Admin access is restricted to authorised accounts.
          </p>
          <h3>Limitation</h3>
          <p>
            The site is provided as is. We are not liable for indirect or consequential losses. This does not limit
            rights that cannot be limited by law.
          </p>
        </section>

        <section id="refund" className="legal-section">
          <h2>Refund Policy</h2>
          <p>
            You can return an item within 7 days of delivery for a full refund. Items must be unused, in original
            packaging, and in the same condition as received. Personalised or damaged items are not eligible.
          </p>
          <h3>How to request a refund</h3>
          <p>
            Email us with your order number and the reason. We will confirm and share return instructions. Refunds
            are processed to the original payment method within 7 to 10 business days after we receive the item.
          </p>
          <h3>Cancellation</h3>
          <p>
            You can cancel an order before it ships. Contact us as soon as possible. Orders already shipped cannot be
            cancelled but may be returned under this policy.
          </p>
          <h3>Exceptions</h3>
          <p>
            Sale and clearance items follow the same 7-day policy. We reserve the right to refuse returns that do not
            meet the conditions above.
          </p>
        </section>

        <section id="cookies" className="legal-section">
          <h2>Cookie Policy</h2>
          <p>
            We use cookies and similar storage to keep the site working and to remember your choices. Essential
            cookies keep you signed in and store your cart and wishlist. Non-essential cookies are used only with your
            consent.
          </p>
          <h3>Types of cookies</h3>
          <ul>
            <li>Essential: sign-in session, cart, wishlist, and your cookie choice.</li>
            <li>Functional: language and display preferences.</li>
            <li>Analytics: none at present. If added later, we will ask for consent.</li>
          </ul>
          <h3>Managing cookies</h3>
          <p>
            You can accept or reject non-essential cookies using the banner shown on your first visit. You can change
            your choice at any time by clearing site data in your browser.
          </p>
        </section>

        <div className="legal-foot">
          <p>
            Questions about these policies? Write to{" "}
            <a href="mailto:concierge@zarmahe.example">concierge@zarmahe.example</a>.
          </p>
          <p className="legal-note">
            Note: business details such as registered name, address, and GST number are placeholders. Add them before
            launch. These documents are a draft and need legal review.
          </p>
          <Link to="/" className="btn btn-gold">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}