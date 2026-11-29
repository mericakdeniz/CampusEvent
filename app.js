// Import the Supabase JavaScript client from the CDN.
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

// Supabase project configuration.
// Replace the placeholder values with the credentials from the Supabase dashboard.
const supabaseUrl = 'https://gymbyiscyyzlrygxnubu.supabase.co';
const supabaseKey = 'sb_publishable_ZHknLWF5-CSKSXJ2GAcyhA_xj4NqieY';
const supabase = createClient(supabaseUrl, supabaseKey);

// Cache frequently used DOM elements.
const form = document.getElementById("attendanceForm");
const message = document.getElementById("message");
const button = document.getElementById("submitBtn");

// Handle form submission: validate input, persist the record to Supabase, and reset the form.
form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const name = document.getElementById("name").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const email = document.getElementById("email").value.trim();

  if (!name || !phone || !email) {
    return;
  }

  button.disabled = true;
  button.textContent = "Kaydediliyor...";
  message.textContent = "";

  try {
    // Insert a new row into the "registrations" table.
    const { error } = await supabase
      .from('registrations')
      .insert([
        { 
          name: name, 
          phone: phone, 
          email: email,
          event_name: 'Etkinlik'
        }
      ]);

    if (error) throw error;

    message.textContent = "Katılım kaydınız başarıyla oluşturuldu.";
    message.style.color = "green";
    form.reset();
  } catch (error) {
    console.error(error);
    message.textContent = "Kayıt sırasında hata oluştu. Lütfen tekrar deneyin.";
    message.style.color = "red";
  } finally {
    button.disabled = false;
    button.textContent = "Katılımımı Kaydet";
  }
});

// ---------------------------------------------------------------------------
// Share section: QR code generation, WhatsApp and clipboard integration
// ---------------------------------------------------------------------------

const pageUrl = window.location.href;
const qrContainer = document.getElementById("qrcode");
const whatsappBtn = document.getElementById("whatsappBtn");
const copyBtn = document.getElementById("copyBtn");
const shareMessage = document.getElementById("shareMessage");

// Generate a QR code that points to the current page URL.
if (qrContainer && window.QRCode) {
  new QRCode(qrContainer, {
    text: pageUrl,
    width: 180,
    height: 180,
    colorDark: "#241747",
    colorLight: "#ffffff",
    correctLevel: QRCode.CorrectLevel.H
  });
}

const shareText = "Etkinlik katılım formu: ";

// Open WhatsApp with a pre-filled message that includes the form URL.
whatsappBtn?.addEventListener("click", () => {
  const waUrl = "https://wa.me/?text=" + encodeURIComponent(shareText + pageUrl);
  window.open(waUrl, "_blank", "noopener");
});

// Copy the form URL to the clipboard.
copyBtn?.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(pageUrl);
    shareMessage.textContent = "Bağlantı kopyalandı.";
    shareMessage.style.color = "green";
  } catch (error) {
    console.error(error);
    shareMessage.textContent = "Bağlantı kopyalanamadı.";
    shareMessage.style.color = "red";
  }
});