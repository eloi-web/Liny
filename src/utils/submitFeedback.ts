const FORM_ACTION =
  'https://docs.google.com/forms/d/e/1FAIpQLSdQzHgPxQyMyHGxyF_CF7ApzR756sfllI0Pr9WRn6lHK33iEA/formResponse';

const FIELDS = {
  device: 'entry.1465800594',
  browser: 'entry.97468891',
  issue: 'entry.1542068743',
  details: 'entry.1762151344',
  email: 'entry.526527569',
} as const;

export interface FeedbackPayload {
  device: string;
  browser: string;
  issue: string;
  details: string;
  email: string;
}

export async function submitFeedback(payload: FeedbackPayload): Promise<void> {
  const body = new URLSearchParams();
  body.set(FIELDS.device, payload.device);
  body.set(FIELDS.browser, payload.browser);
  body.set(FIELDS.issue, payload.issue);
  body.set(FIELDS.details, payload.details.trim());

  const email = payload.email.trim();
  if (email) body.set(FIELDS.email, email);

  // Google Forms does not send CORS headers. no-cors still delivers the POST.
  // credentials omit keeps this compatible with COEP credentialless.
  await fetch(FORM_ACTION, {
    method: 'POST',
    mode: 'no-cors',
    credentials: 'omit',
    body,
  });
}
