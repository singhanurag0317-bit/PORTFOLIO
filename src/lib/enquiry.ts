export const sampleEnquiry = {
  name: "Ari Shah", email: "ari@example.test", businessName: "Sample Studio",
  projectDescription: "Build a booking page for our studio.",
};

export function simulateEnquiry(data: typeof sampleEnquiry, service: string) {
  const email = data.email.trim();
  if (!data.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !data.businessName.trim() || !data.projectDescription.trim()) {
    return { status: 400, detail: "Complete all four fields and use a valid email address. Validation stops before mail setup." };
  }
  if (service === "Missing setup") return { status: 503, detail: "The server lacks mail credentials. No delivery was attempted." };
  if (service === "Mail rejected") return { status: 502, detail: "The mail transport failed. The visitor can retry or use the email link." };
  return { status: 200, detail: "The simulated transport accepted the enquiry. Replies go to " + email + "." };
}
