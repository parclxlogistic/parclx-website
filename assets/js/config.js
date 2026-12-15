/* ==========================================================================
   Parclx — config.js

   Everything that can change without touching the site lives here.

   1) WHATSAPP NUMBER
   Mohamed is sending the number. Until it is here, WHATSAPP_NUMBER stays an
   empty string, and every "تواصل معنا" control and the floating corner button
   fall back to the contact section: nothing breaks, nothing points at a fake
   number. International format, digits only, no plus and no spaces.

   2) FORM DELIVERY (Web3Forms — the same service the old parclx.com uses)
   One key for both forms: job@parclx.com and info@parclx.com are the same
   mailbox, so the key is bound to it and no "to" field is sent or invented.
   The two forms are told apart by subject:
       QUOTE_SUBJECT  طلب تسعير أو خدمة        (quote / service form)
       JOB_SUBJECT    طلب توظيف - كابتن توصيل  (captain application form)
   If the mailboxes are ever split, put a second key in JOB_ACCESS_KEY and the
   captain form starts using it; leaving it empty means both use ACCESS_KEY.
   ========================================================================== */
window.PARCLX_CONFIG = {
  WHATSAPP_NUMBER: '',   // <-- الرقم هنا (مثال: '966500000000')

  FORM: {
    ENDPOINT: 'https://api.web3forms.com/submit',
    ACCESS_KEY: '2b513cee-d904-4227-a50d-2e2263a4f4ce', // bound to info@parclx.com
    JOB_ACCESS_KEY: '',                                 // empty: the captain form uses ACCESS_KEY too
    FROM_NAME: 'موقع باركلكس',
    QUOTE_SUBJECT: 'طلب تسعير أو خدمة - باركلكس',
    JOB_SUBJECT: 'طلب توظيف - كابتن توصيل'
  }
};
/* ▓▓▓  end of config  ▓▓▓ */
