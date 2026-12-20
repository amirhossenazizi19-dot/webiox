/* ============================================================
   EBDAM OPTIC — runtime configuration for the contact form
   ------------------------------------------------------------
   Loaded on every page by js/modules/form.js (on demand, so the
   order between the bootstrap and the ES modules can never drop
   the configuration). There is NO private secret in this repo:
   the endpoints used here are free, keyless form relays.

   DELIVERY CHAIN
     1) FormSubmit.co  (default, free, no signup)
        → POST https://formsubmit.co/ajax/<receiver inbox>
        → the first submission mails a one-time activation link to
          that inbox; after clicking it, every later request arrives
          automatically.
     2) Web3Forms (optional, free key from https://web3forms.com)
        → used when an access key is configured.
     3) Fallback that always works: the visitor's own mail app
        (mailto with the full request) + WhatsApp / Bale links.

   TO CHANGE THE RECEIVER: edit contactReceiverEmail below.
   ============================================================ */
window.EBDAM_CONFIG = {
  /* inbox that receives every contact request */
  contactReceiverEmail: 'amirhossenazizi19@gmail.com',

  /* provider order:
       'auto'      → Web3Forms (when a key is set) first, FormSubmit as backup
       'web3forms' → Web3Forms only
       'formsubmit'→ FormSubmit only */
  provider: 'auto',

  /* optional Web3Forms access key (alias of the inbox above) */
  web3formsAccessKey: '',

  /* also send a copy of the notification to the visitor.
     OFF by default: FormSubmit needs every CC address to be activated
     separately, and the CC request itself fails with HTTP 500. */
  ccVisitor: false,

  /* FormSubmit AJAX endpoint (override only for local QA) */
  formsubmitEndpointBase: 'https://formsubmit.co/ajax/',
};
