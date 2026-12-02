// Every form the site can show. The public pages and the admin inbox are both built from this file,
// so a question added or reworded here shows up everywhere. Old submissions keep the wording they had.
//
// Field types: text, email, tel, url, textarea, select, radio, checks (pick several).

const BOOKING_APPS = ["Vagaro", "GlossGenius", "Square", "Booksy", "Fresha", "Other", "None yet"];

export const FORMS = {
  inquiry: {
    title: "Let's build your site",
    short: "Inquiry",
    eyebrow: "Start here",
    intro: "A few quick questions so I know about your chair before we talk. Takes about 3 minutes.",
    thanks: "Thanks! I'll reach out within a day to set up a quick 15-minute call.",
    sendMessage: null, // public: linked from the homepage, not sent from the inbox
    sections: [
      {
        title: "About you",
        fields: [
          { name: "name", label: "Your name", type: "text", required: true, autocomplete: "name" },
          { name: "business", label: "Salon or business name", type: "text", required: true, autocomplete: "organization" },
          { name: "email", label: "Email", type: "email", required: true, autocomplete: "email" },
          { name: "phone", label: "Phone", type: "tel", autocomplete: "tel" },
          { name: "instagram", label: "Instagram handle", type: "text", placeholder: "@yourhandle" },
          { name: "city", label: "City and state", type: "text", required: true, autocomplete: "address-level2" },
        ],
      },
      {
        title: "Your chair",
        fields: [
          { name: "setup", label: "How do you work?", type: "radio", options: ["Booth renter", "Suite owner", "Salon owner", "Work for a salon", "Other"] },
          { name: "specialties", label: "What do you specialize in?", type: "textarea", rows: 2, placeholder: "Blonding, extensions, curly cuts…" },
          { name: "booking_app", label: "Which booking app do you use?", type: "select", options: BOOKING_APPS },
        ],
      },
      {
        title: "Your site",
        fields: [
          { name: "has_site", label: "Do you have a website now?", type: "radio", required: true, options: ["No, this would be my first", "Yes, and I want a new one"] },
          { name: "current_url", label: "Current website or link-in-bio", type: "url", placeholder: "https://" },
          { name: "domain", label: "Do you own a domain name?", type: "radio", options: ["Yes", "Not yet", "Not sure"] },
          { name: "goals", label: "What should your site do for you?", type: "checks", options: ["Get found on Google", "Cut down on DMs about prices and policies", "Bring in the right clients", "Look more professional", "Show off my portfolio", "Make booking easier"] },
          { name: "addons", label: "Interested in any add-ons?", type: "checks", options: ["Extra pages", "Google Business Profile setup", "Rush launch within 5 days"] },
          { name: "timeline", label: "When do you want it live?", type: "select", required: true, options: ["As soon as possible", "Within 2 weeks", "Within a month", "Just exploring"] },
        ],
      },
      {
        title: "Let's talk",
        fields: [
          { name: "message", label: "What's not working right now, or anything else I should know?", type: "textarea", rows: 4 },
          { name: "contact_pref", label: "Best way to reach you", type: "radio", required: true, options: ["Instagram DM", "Text", "Phone call", "Email"] },
          { name: "best_time", label: "Good times for a quick call", type: "text", placeholder: "Mondays, or weekdays after 6pm" },
          { name: "heard", label: "How did you hear about me?", type: "select", options: ["Instagram", "A friend or client", "Another stylist", "Google", "Other"] },
        ],
      },
    ],
  },

  design: {
    title: "Design questionnaire",
    short: "Design",
    eyebrow: "Step 2",
    intro: "This is where your site's look and feel comes from. There are no wrong answers, and links and examples help most. Takes about 10 minutes.",
    thanks: "Got it! I'll start on your design and send a first look soon.",
    sendMessage: "Hi {first}! Here's the design questionnaire for your site. It takes about 10 minutes, and examples of sites or accounts you love help a ton: {link}",
    sections: [
      {
        title: "Your brand",
        fields: [
          { name: "display_name", label: "Your name or business, exactly as it should appear on the site", type: "text", required: true },
          { name: "tagline", label: "A tagline, if you have one", type: "text", placeholder: "Lived-in color for busy women" },
          { name: "logo", label: "Do you have a logo?", type: "radio", options: ["Yes", "No, a clean text logo is fine", "I'd like help with one"] },
          { name: "colors", label: "Brand colors", type: "text", help: "Hex codes, or describe them: \"warm neutrals with a pop of pink\"." },
          { name: "vibe", label: "Which feel fits your chair?", type: "checks", options: ["Warm and cozy", "Bright and bold", "Clean and minimal", "Luxe and elegant", "Edgy and modern", "Boho and natural", "Playful and fun"] },
          { name: "three_words", label: "Three words you'd want a new client to use about you", type: "text" },
        ],
      },
      {
        title: "Inspiration",
        fields: [
          { name: "love", label: "Websites or Instagram accounts you love the look of", type: "textarea", rows: 3, help: "Paste links and say what you like about each one." },
          { name: "avoid", label: "Anything you don't want?", type: "textarea", rows: 2, placeholder: "Colors, styles, things you've seen and hated" },
        ],
      },
      {
        title: "Your clients",
        fields: [
          { name: "ideal_client", label: "Describe your ideal client", type: "textarea", rows: 3, required: true },
          { name: "more_of", label: "Services you want more of", type: "textarea", rows: 2 },
          { name: "less_of", label: "Services you want less of, or don't want to show", type: "textarea", rows: 2 },
          { name: "taking", label: "Are you taking new clients?", type: "radio", options: ["Yes, taking new clients", "Referral only", "Waitlist"] },
        ],
      },
      {
        title: "Pages and features",
        fields: [
          { name: "pages", label: "Which sections do you want?", type: "checks", options: ["Services and pricing", "Gallery", "About me", "Reviews", "FAQ", "Policies", "Contact and directions"] },
          { name: "extra_page", label: "Your free extra page", type: "select", options: ["Bridal", "Extensions", "Education or classes", "Products or shop", "Gift cards", "Booth rental or careers", "Other", "Not needed"] },
          { name: "features", label: "Anything else you'd like on the site?", type: "checks", options: ["Instagram feed", "Google reviews", "Map and directions", "Deposit and cancellation policy", "New client form", "Gift card link", "Before and after slider"] },
        ],
      },
      {
        title: "Problems to solve",
        fields: [
          { name: "dm_questions", label: "What do clients DM you about most?", type: "textarea", rows: 3 },
          { name: "frustrations", label: "What frustrates you about how clients find or book you right now?", type: "textarea", rows: 3, required: true },
          { name: "one_thing", label: "If your site did one thing perfectly, what should it be?", type: "textarea", rows: 2 },
        ],
      },
      {
        title: "Domain and launch",
        fields: [
          { name: "domain", label: "Domain you own or want", type: "text", placeholder: "yournamehair.com" },
          { name: "launch_date", label: "Any date to aim for? (an opening, a promo, an event)", type: "text" },
          { name: "anything", label: "Anything else?", type: "textarea", rows: 3 },
        ],
      },
    ],
  },

  content: {
    title: "Content checklist",
    short: "Content",
    eyebrow: "Step 3",
    intro: "Everything that goes on your site. Share links to a Google Drive, Dropbox or Google Photos folder instead of attachments. Please don't put passwords in this form.",
    thanks: "Thank you! That's everything I need to build your site.",
    sendMessage: "Hi {first}! Here's the checklist of photos, prices and details for your site. Share a Google Drive or Dropbox link for photos: {link}",
    sections: [
      {
        title: "Photos and logo",
        fields: [
          { name: "photos", label: "Link to a folder of your best work (15 to 30 photos)", type: "url", required: true, placeholder: "https://" },
          { name: "headshot", label: "Link to a photo of you for the About section", type: "url", placeholder: "https://" },
          { name: "logo_files", label: "Link to your logo files", type: "url", placeholder: "https://" },
        ],
      },
      {
        title: "Services",
        fields: [
          { name: "services", label: "Your services, with prices and how long each takes", type: "textarea", rows: 8, required: true, placeholder: "Full balayage · from $220 · 3 hrs\nGloss · $65 · 45 min" },
          { name: "booking_link", label: "Your booking link", type: "url", required: true, placeholder: "https://" },
        ],
      },
      {
        title: "About you",
        fields: [
          { name: "bio", label: "A few sentences about you", type: "textarea", rows: 5, help: "How you got started, what you love about hair, years of experience, certifications. I'll polish the wording." },
        ],
      },
      {
        title: "Details",
        fields: [
          { name: "address", label: "Salon or suite address", type: "text", autocomplete: "street-address" },
          { name: "hours", label: "Hours", type: "textarea", rows: 3 },
          { name: "public_phone", label: "Phone to show on the site (optional)", type: "tel" },
          { name: "public_email", label: "Email to show on the site (optional)", type: "email" },
          { name: "socials", label: "Instagram, TikTok, Facebook", type: "text" },
        ],
      },
      {
        title: "Policies, FAQ and reviews",
        fields: [
          { name: "policies", label: "Deposit, cancellation, late and new-client policies", type: "textarea", rows: 4 },
          { name: "faq", label: "Questions you want answered on the site", type: "textarea", rows: 4 },
          { name: "reviews", label: "Favorite reviews to feature, or a link to your Google or booking-app reviews", type: "textarea", rows: 4 },
        ],
      },
    ],
  },

  revision: {
    title: "Request a change",
    short: "Revision",
    eyebrow: "Revisions",
    intro: "Spotted something to change? Send one request per change so nothing gets missed.",
    thanks: "Got it! I'll make the change and let you know when it's live.",
    sendMessage: "Hi {first}! Your site is ready to look over. Use this link to send any changes, one per request, as many times as you need: {link}",
    sections: [
      {
        title: "The change",
        fields: [
          { name: "page", label: "Where on the site?", type: "select", required: true, options: ["Home", "Services and pricing", "Gallery", "About", "FAQ or policies", "Contact", "Extra page", "Whole site"] },
          { name: "change", label: "What should change?", type: "textarea", rows: 5, required: true },
          { name: "priority", label: "How important is it?", type: "radio", required: true, options: ["Must fix before launch", "Nice to have", "Just an idea"] },
          { name: "screenshot", label: "Link to a screenshot (optional)", type: "url", placeholder: "https://" },
        ],
      },
    ],
  },

  feedback: {
    title: "How did we do?",
    short: "Feedback",
    eyebrow: "After launch",
    intro: "Your site is live! Two minutes of feedback helps me a lot, and helps other stylists find me.",
    thanks: "Thank you so much! It means a lot.",
    sendMessage: "Hi {first}! Your site is live 🎉 Would you mind leaving a little feedback? Takes 2 minutes: {link}",
    sections: [
      {
        title: "Your experience",
        fields: [
          { name: "rating", label: "How happy are you with your site?", type: "radio", required: true, options: ["5 ★ Love it", "4 ★ Really happy", "3 ★ It's okay", "2 ★ Not quite right", "1 ★ Unhappy"] },
          { name: "love", label: "What do you love most?", type: "textarea", rows: 3 },
          { name: "improve", label: "Anything that could have been better?", type: "textarea", rows: 3 },
        ],
      },
      {
        title: "Testimonial",
        fields: [
          { name: "testimonial", label: "A sentence or two I can share with other stylists", type: "textarea", rows: 3 },
          { name: "permission", label: "Can I share it on my site?", type: "radio", options: ["Yes, with my name and business", "Yes, first name only", "Please don't share"] },
          { name: "referral", label: "Know another stylist who'd want a site?", type: "text", placeholder: "Name or @handle" },
        ],
      },
    ],
  },
};

export const FORM_KEYS = Object.keys(FORMS);
export const SENDABLE = FORM_KEYS.filter((k) => FORMS[k].sendMessage);

const LIMIT = 5000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Reads a submitted FormData against a form definition.
// Returns { answers, values, errors }: answers keeps labels so old submissions read correctly if questions change.
export function readSubmission(form, data) {
  const errors = {};
  const values = {};
  const answers = [];
  for (const section of form.sections) {
    const rows = [];
    for (const f of section.fields) {
      let v;
      if (f.type === "checks") {
        v = data.getAll(f.name).map(String).filter((x) => f.options.includes(x));
      } else {
        v = String(data.get(f.name) ?? "").trim().slice(0, LIMIT);
        if ((f.type === "radio" || f.type === "select") && v && !f.options.includes(v)) v = "";
      }
      values[f.name] = v;
      const empty = Array.isArray(v) ? v.length === 0 : v === "";
      if (f.required && empty) errors[f.name] = "Please fill this in.";
      else if (!empty && f.type === "email" && !EMAIL_RE.test(v)) errors[f.name] = "That email doesn't look right.";
      else if (!empty && f.type === "url" && !/^https?:\/\/\S+$/i.test(v)) {
        if (/^[\w-]+(\.[\w-]+)+\S*$/.test(v)) values[f.name] = v = "https://" + v;
        else errors[f.name] = "Paste the full link, starting with https://";
      }
      rows.push({ q: f.label, a: v });
    }
    answers.push({ section: section.title, rows });
  }
  return { answers, values, errors };
}
