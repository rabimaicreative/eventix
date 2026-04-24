// =======================
// GLOBAL STATE
// =======================
let currentPrice = 0;

// =======================
// NAVIGATION
// =======================
function goDetail(title, info, price) {
  const url = `detail.html?title=${encodeURIComponent(title)}&info=${encodeURIComponent(info)}&price=${price}`;
  window.location.href = url;
}

function goCheckout() {
  const params = window.location.search;
  window.location.href = "checkout.html" + params;
}

// =======================
// GET QUERY PARAMS
// =======================
function getQuery() {
  const params = new URLSearchParams(window.location.search);
  return {
    title: params.get("title"),
    info: params.get("info"),
    price: params.get("price"),
    name: params.get("name"),
    qty: params.get("qty"),
    id: params.get("id"),
  };
}

// =======================
// SAFE SET TEXT
// =======================
function setText(id, value) {
  const el = document.getElementById(id);
  if (el && value !== null && value !== undefined) {
    el.innerText = value;
  }
}

// =======================
// DETAIL PAGE
// =======================
if (window.location.pathname.includes("detail.html")) {
  const data = getQuery();

  setText("title", data.title);
  setText("info", data.info);
  setText("price", "Rp " + Number(data.price).toLocaleString());
}

// =======================
// CHECKOUT PAGE
// =======================
if (window.location.pathname.includes("checkout.html")) {
  const data = getQuery();

  currentPrice = Number(data.price);

  setText("title", data.title);
  setText("info", data.info);

  setText("summaryTitle", data.title);
  setText("summaryPrice", "Harga: Rp " + currentPrice.toLocaleString());

  updateTotal();
}

// =======================
// UPDATE TOTAL
// =======================
function updateTotal() {
  const qtyInput = document.getElementById("qty");
  if (!qtyInput) return;

  const qty = qtyInput.value || 1;
  const total = currentPrice * qty;

  setText("summaryQty", qty);
  setText("totalPrice", "Total: Rp " + total.toLocaleString());
}

// =======================
// SUBMIT ORDER
// =======================
function submitOrder() {
  const name = document.getElementById("name").value;
  const email = document.getElementById("email").value;
  const phone = document.getElementById("phone").value;
  const qty = document.getElementById("qty").value;

  if (!name || !email || !phone) {
    alert("Isi semua data dulu!");
    return;
  }

  const ticketId = "EVT-" + Math.floor(Math.random() * 100000);

  const params = new URLSearchParams(window.location.search);

  params.set("name", name);
  params.set("qty", qty);
  params.set("id", ticketId);

  window.location.href = "ticket.html?" + params.toString();
}

// =======================
// TICKET PAGE + QR
// =======================
if (window.location.href.includes("ticket.html")) {
  document.addEventListener("DOMContentLoaded", () => {
    const data = getQuery();

    console.log("TICKET DATA:", data);

    setText("title", data.title);
    setText("info", data.info);
    setText("name", data.name);
    setText("qty", data.qty);

    const priceEl = document.getElementById("price");
    if (priceEl && data.price) {
      priceEl.innerText = "Rp " + Number(data.price).toLocaleString();
    }

    const qrElement = document.getElementById("qrcode");
    if (!qrElement) return;

    const ticketId = data.id || "EVT-" + Math.floor(Math.random() * 100000);

    const qrData = ticketId;

    setTimeout(() => {
      new QRCode(qrElement, {
        text: qrData,
        width: 280,
        height: 280,
      });
    }, 150);
  });
}
// =======================
// SCAN QR PAGE (FINAL)
// =======================
if (window.location.pathname.includes("scan.html")) {
  window.addEventListener("load", async () => {
    const resultEl = document.getElementById("result");
    const html5QrCode = new Html5Qrcode("reader");

    function onScanSuccess(decodedText) {
      console.log("HASIL SCAN:", decodedText);

      let ticketId = "";
      let name = "";

      // =======================
      // SUPPORT JSON & STRING
      // =======================
      try {
        const data = JSON.parse(decodedText);
        ticketId = data.id;
        name = data.name || "";
      } catch {
        ticketId = decodedText; // kalau bukan JSON
      }

      if (!ticketId) {
        resultEl.innerText = "❌ QR TIDAK VALID";
        resultEl.style.color = "red";
        return;
      }

      // =======================
      // ANTI DOUBLE SCAN
      // =======================
      const scanned = JSON.parse(localStorage.getItem("scannedTickets")) || [];

      if (scanned.includes(ticketId)) {
        resultEl.innerText = "❌ SUDAH DIGUNAKAN";
        resultEl.style.color = "red";
        return;
      }

      // =======================
      // VALID
      // =======================
      resultEl.innerText = "✅ VALID - " + (name || ticketId);
      resultEl.style.color = "lime";

      scanned.push(ticketId);
      localStorage.setItem("scannedTickets", JSON.stringify(scanned));
    }

    function onScanError(err) {
      // optional (biar gak spam console)
    }

    try {
      // =======================
      // START CAMERA (BELAKANG)
      // =======================
      await html5QrCode.start(
        { facingMode: "environment" }, // kamera belakang
        {
          fps: 20,
          qrbox: { width: 300, height: 300 },
          aspectRatio: 1.0,
        },
        onScanSuccess,
        onScanError,
      );
    } catch (err) {
      console.error(err);
      resultEl.innerText = "❌ Tidak bisa akses kamera";
      resultEl.style.color = "red";
    }
  });
}
