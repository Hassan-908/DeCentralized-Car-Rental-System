const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");
const PDFDocument = require("pdfkit");
const dotenv = require("dotenv");

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.FRONTEND_ORIGIN || "http://localhost:3000",
  })
);
app.use(express.json());

const requiredEnv = ["EMAIL_USER", "EMAIL_PASS"];
const missingEnv = requiredEnv.filter((envKey) => !process.env[envKey]);

if (missingEnv.length > 0) {
  console.warn(
    `[email-server] Missing environment variables: ${missingEnv.join(", ")}. Email sending will fail until configured.`
  );
}

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const formatInr = (value) => {
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue)) {
    return String(value || "-");
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(numericValue);
};

const normalizeBookingData = (payload = {}) => {
  const inrPart = payload.priceInr || payload.price;
  const ethPart = payload.priceEth;

  const combinedPrice =
    inrPart && ethPart
      ? `${formatInr(inrPart)} (${ethPart} ETH)`
      : inrPart
        ? String(inrPart)
        : "-";

  return {
    bookingId: payload.bookingId,
    name: payload.name,
    email: payload.email,
    car: payload.car,
    pickup: payload.pickup,
    drop: payload.drop,
    dates: payload.dates,
    priceCombined: combinedPrice,
    priceInr: inrPart ? formatInr(inrPart) : "-",
    priceEth: ethPart ? `${ethPart} ETH` : "-",
  };
};

const validateBookingData = (booking, requireEmail = false) => {
  const required = ["bookingId", "name", "car", "pickup", "drop", "dates"];
  const missingRequired = required.filter((field) => !booking[field]);

  if (!booking.priceCombined || booking.priceCombined === "-") {
    missingRequired.push("price");
  }

  if (requireEmail && !booking.email) {
    missingRequired.push("email");
  }

  return missingRequired;
};

const drawDivider = (doc) => {
  const y = doc.y;
  doc
    .moveTo(doc.page.margins.left, y)
    .lineTo(doc.page.width - doc.page.margins.right, y)
    .lineWidth(1)
    .strokeColor("#dbe5f2")
    .stroke();
  doc.moveDown(1);
};

const buildReceiptPdfBuffer = (booking) =>
  new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margin: 50,
    });

    const chunks = [];

    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", (error) => reject(error));

    doc.rect(0, 0, doc.page.width, 92).fill("#0f172a");

    doc
      .fillColor("#f8fafc")
      .font("Helvetica-Bold")
      .fontSize(22)
      .text("One Rent A Car", 50, 28, { align: "left" });

    doc
      .font("Helvetica")
      .fontSize(12)
      .fillColor("#cbd5e1")
      .text("Booking Receipt", 50, 56, { align: "left" });

    doc.y = 120;

    doc
      .font("Helvetica-Bold")
      .fontSize(16)
      .fillColor("#0f172a")
      .text("Booking Receipt", { align: "left" })
      .moveDown(0.3);

    drawDivider(doc);

    const lines = [
      ["Booking ID", booking.bookingId],
      ["Name", booking.name],
      ["Car", booking.car],
      ["Pickup & Drop", `${booking.pickup} -> ${booking.drop}`],
      ["Dates", booking.dates],
      ["Price", `${booking.priceInr} (${booking.priceEth})`],
      ["Status", "Confirmed"],
    ];

    lines.forEach(([label, value]) => {
      doc
        .font("Helvetica-Bold")
        .fontSize(11)
        .fillColor("#334155")
        .text(label, { width: 160, continued: true });
      doc
        .font("Helvetica")
        .fontSize(11)
        .fillColor("#111827")
        .text(value || "-");
      doc.moveDown(0.5);
    });

    drawDivider(doc);

    doc
      .font("Helvetica")
      .moveDown(1.2)
      .fontSize(10)
      .fillColor("#475569")
      .text("Thank you for booking with One Rent A Car.");

    doc.end();
  });

app.post("/send-confirmation-email", async (req, res) => {
  const booking = normalizeBookingData(req.body);
  const missingRequired = validateBookingData(booking, true);

  if (missingRequired.length > 0) {
    return res.status(400).json({
      success: false,
      error: `Missing required booking fields: ${missingRequired.join(", ")}`,
    });
  }

  try {
    const receiptPdf = await buildReceiptPdfBuffer(booking);

    const html = `
      <div style="font-family: Arial, sans-serif; color: #0f172a; line-height: 1.6;">
        <h2 style="margin-bottom: 8px;">Booking Confirmation - One Rent A Car</h2>
        <p>Hi ${booking.name},</p>
        <p>Your booking has been confirmed. Here are your reservation details:</p>
        <table cellpadding="6" cellspacing="0" style="border-collapse: collapse;">
          <tr><td><strong>Booking ID</strong></td><td>${booking.bookingId}</td></tr>
          <tr><td><strong>Car</strong></td><td>${booking.car}</td></tr>
          <tr><td><strong>Pickup</strong></td><td>${booking.pickup}</td></tr>
          <tr><td><strong>Drop</strong></td><td>${booking.drop}</td></tr>
          <tr><td><strong>Dates</strong></td><td>${booking.dates}</td></tr>
          <tr><td><strong>Total Price</strong></td><td>${booking.priceCombined}</td></tr>
          <tr><td><strong>Status</strong></td><td>Confirmed</td></tr>
        </table>
        <p style="margin-top: 16px;">Your receipt is attached as a PDF.</p>
        <p>Thank you for choosing One Rent A Car.</p>
      </div>
    `;

    await transporter.sendMail({
      from: `One Rent A Car <${process.env.EMAIL_USER}>`,
      to: booking.email,
      subject: "Booking Confirmation - One Rent A Car",
      html,
      attachments: [
        {
          filename: `receipt-${booking.bookingId}.pdf`,
          content: receiptPdf,
          contentType: "application/pdf",
        },
      ],
    });

    return res.json({ success: true });
  } catch (error) {
    console.error("[email-server] Failed to send booking confirmation:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to send confirmation email.",
    });
  }
});

app.post("/generate-receipt", async (req, res) => {
  const booking = normalizeBookingData(req.body);
  const missingRequired = validateBookingData(booking, false);

  if (missingRequired.length > 0) {
    return res.status(400).json({
      success: false,
      error: `Missing required booking fields: ${missingRequired.join(", ")}`,
    });
  }

  try {
    const receiptPdf = await buildReceiptPdfBuffer(booking);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="receipt-${booking.bookingId}.pdf"`
    );

    return res.send(receiptPdf);
  } catch (error) {
    console.error("[email-server] Failed to generate receipt:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to generate receipt.",
    });
  }
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.listen(port, () => {
  console.log(`[email-server] Running on http://localhost:${port}`);
});
