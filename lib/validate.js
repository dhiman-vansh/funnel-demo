const YEAR = new Date().getFullYear();
const str = (v, max = 100) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export const STEPS = ["location", "details", "contact"];

// Returns { errors } or { clean }. Only whitelisted fields are ever kept.
export function validateStep(step, d = {}) {
  const e = {}, c = {};
  if (step === "location") {
    c.zip = str(d.zip, 5);
    if (!/^\d{5}$/.test(c.zip)) e.zip = "Enter a 5-digit ZIP code.";
    c.propertyType = str(d.propertyType, 10);
    if (!["house", "condo"].includes(c.propertyType)) e.propertyType = "Choose house or condo.";
  } else if (step === "details") {
    c.yearBuilt = Number(d.yearBuilt);
    if (!Number.isInteger(c.yearBuilt) || c.yearBuilt < 1800 || c.yearBuilt > YEAR)
      e.yearBuilt = `Enter a year between 1800 and ${YEAR}.`;
    c.sqft = Number(d.sqft);
    if (!Number.isInteger(c.sqft) || c.sqft < 200 || c.sqft > 50000)
      e.sqft = "Enter square feet between 200 and 50,000.";
    c.claims = str(d.claims, 5);
    if (!["none", "1", "2+"].includes(c.claims)) e.claims = "Choose one.";
  } else if (step === "contact") {
    c.firstName = str(d.firstName, 50);
    c.lastName = str(d.lastName, 50);
    if (c.firstName.length < 2) e.firstName = "Enter your first name.";
    if (c.lastName.length < 2) e.lastName = "Enter your last name.";
    c.email = str(d.email, 120).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.email)) e.email = "Enter a valid email address.";
    let phone = str(d.phone, 20).replace(/\D/g, "");
    if (phone.length === 11 && phone[0] === "1") phone = phone.slice(1);
    c.phone = phone;
    if (!/^[2-9]\d{2}[2-9]\d{6}$/.test(phone)) e.phone = "Enter a valid 10-digit US phone number.";
    if (d.consent !== true) e.consent = "Please agree to continue.";
    c.consent = d.consent === true;
  } else {
    return { errors: { step: "Unknown step." } };
  }
  return Object.keys(e).length ? { errors: e } : { clean: c };
}
