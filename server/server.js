// server.js
const express = require("express");
const mongoose = require("mongoose");
const nodemailer = require("nodemailer");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

// ✅ Connect to MongoDB
mongoose
  .connect("mongodb://127.0.0.1:27017/portfolioDB", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ MongoDB Connection Error:", err));

// ✅ Define Schema & Model
const contactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    message: { type: String, required: true },
  },
  { timestamps: true }
);

const Contact = mongoose.model("Contact", contactSchema);

// ✅ POST /contact → Save to MongoDB + Send Email
app.post("/contact", async (req, res) => {
    console.log(req.body);
  try {
    const { name, email, message } = req.body;

    // Save message in MongoDB
    const newContact = new Contact({ name, email, message });
    await newContact.save();

    // Send email via Nodemailer (using Gmail App Password)
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: "mamidiharsh2006@gmail.com",
        pass: "lmag wuvj ztls nxzj", // ⚠️ App password, not your real Gmail password
      },
    });

    await transporter.sendMail({
      from: email,
      to: "mamidiharsh2006@gmail.com",
      subject: `Portfolio Contact: ${name}`,
      text: message,
      html: `
        <h3>New Contact Message</h3>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Message:</strong><br/>${message}</p>
      `,
    });

    res.json({ success: true, message: "Message saved & email sent!" });
  } catch (error) {
    console.error("❌ Error:", error);
    res.status(500).json({ success: false, message: "Something went wrong." });
  }
});

// Start server
const PORT = 5001;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
