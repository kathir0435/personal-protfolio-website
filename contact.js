const router = require('express').Router();
const { pool } = require('../config/database');
const { body, validationResult } = require('express-validator');
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// POST /api/contact
router.post('/',
  body('name').trim().notEmpty().isLength({ max: 100 }),
  body('email').isEmail().normalizeEmail(),
  body('message').trim().notEmpty().isLength({ min: 10, max: 2000 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { name, email, message } = req.body;

    try {
      // Persist to DB
      await pool.query(
        'INSERT INTO contacts (name, email, message) VALUES ($1, $2, $3)',
        [name, email, message]
      );

      // Send email notification
      if (process.env.SMTP_USER) {
        await transporter.sendMail({
          from: `"Portfolio Contact" <${process.env.SMTP_USER}>`,
          to: process.env.OWNER_EMAIL || process.env.SMTP_USER,
          subject: `New message from ${name}`,
          html: `<h3>New contact form submission</h3>
                 <p><b>Name:</b> ${name}</p>
                 <p><b>Email:</b> ${email}</p>
                 <p><b>Message:</b><br>${message.replace(/\n/g, '<br>')}</p>`,
        });
      }

      res.status(201).json({ message: 'Message received! I will get back to you soon.' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

module.exports = router;
