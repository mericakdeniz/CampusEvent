// Import the Supabase JavaScript client from the CDN.
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

// Supabase project configuration.
const supabaseUrl = 'https://gymbyiscyyzlrygxnubu.supabase.co';
const supabaseKey = 'sb_publishable_ZHknLWF5-CSKSXJ2GAcyhA_xj4NqieY';
const supabase = createClient(supabaseUrl, supabaseKey);

// Cache frequently used DOM elements.
const loginSection = document.getElementById("loginSection");
const dashboard = document.getElementById("dashboard");
const message = document.getElementById("adminMessage");

// In-memory cache of loaded participant records.
let participants = [];

// Authenticate the administrator using email and password.
document.getElementById("loginBtn").onclick = async () => {
  const email = document.getElementById("adminEmail").value;
  const password = document.getElementById("adminPassword").value;

  message.textContent = "";

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email,
      password: password,
    });

    if (error) throw error;
  } catch (error) {
    message.textContent = "Giriş başarısız: " + error.message;
    message.style.color = "red";
  }
};

// Observe authentication state changes and toggle the UI accordingly.
supabase.auth.onAuthStateChange(async (event, session) => {
  if (!session) {
    loginSection.hidden = false;
    dashboard.hidden = true;
    return;
  }

  loginSection.hidden = true;
  dashboard.hidden = false;
  await loadParticipants();
});

// Load all participant records and render them in the table.
async function loadParticipants() {
  try {
    // Select all records, ordered by creation date in descending order.
    const { data, error } = await supabase
      .from('registrations')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    participants = data;
    const tbody = document.getElementById("participantList");
    tbody.replaceChildren();

    participants.forEach((person) => {
      const row = document.createElement("tr");

      const values = [
        person.name,
        person.phone,
        person.email,
        new Date(person.created_at).toLocaleString("tr-TR")
      ];

      values.forEach((value) => {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.appendChild(cell);
      });

      tbody.appendChild(row);
    });

    document.getElementById("total").textContent = participants.length;

  } catch (error) {
    message.textContent = "Veriler yüklenemedi: " + error.message;
    message.style.color = "red";
  }
}

// Sign out the current administrator.
document.getElementById("logoutBtn").onclick = async () => {
  await supabase.auth.signOut();
};

// Export the participant list as a CSV file.
document.getElementById("exportBtn").onclick = () => {
  const rows = [
    ["Ad Soyad", "Telefon", "E-posta", "Tarih"],
    ...participants.map((person) => [
      person.name,
      person.phone,
      person.email,
      new Date(person.created_at).toLocaleString("tr-TR")
    ])
  ];

  // Prefix with a BOM so that Excel detects UTF-8 correctly.
  const csv = "\uFEFF" + rows
    .map((row) =>
      row.map((value) =>
        '"' + String(value ?? "").replace(/"/g, '""') + '"'
      ).join(";")
    )
    .join("\r\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "katilimcilar.csv";
  link.click();

  URL.revokeObjectURL(url);
};