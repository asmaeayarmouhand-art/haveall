import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route for Contact Form
  app.post('/api/contact', async (req, res) => {
    const { name, phone, message } = req.body;

    console.log('Received contact request:', { name, phone, message });

    // Check if SMTP credentials are provided
    const hasCredentials = process.env.SMTP_USER && process.env.SMTP_PASS;

    if (!hasCredentials) {
      console.warn('SMTP credentials missing. Email not sent, but request logged.');
      return res.json({ 
        success: true, 
        message: 'Solicitud recibida (Modo Demo: Configura SMTP para recibir correos reales).' 
      });
    }

    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      const mailOptions = {
        from: `"HAVEALL Web" <${process.env.SMTP_USER}>`,
        to: 'support@haveall.live',
        subject: `Nueva Solicitud Urgente de ${name}`,
        text: `
          Nombre: ${name}
          Teléfono: ${phone}
          Mensaje: ${message}
        `,
        html: `
          <h3>Nueva Solicitud Urgente</h3>
          <p><strong>Nombre:</strong> ${name}</p>
          <p><strong>Teléfono:</strong> ${phone}</p>
          <p><strong>Mensaje:</strong> ${message}</p>
        `,
      };

      await transporter.sendMail(mailOptions);
      res.json({ success: true, message: '¡Gracias! Tu solicitud ha sido enviada con éxito.' });
    } catch (error) {
      console.error('Error sending email:', error);
      res.status(500).json({ success: false, message: 'Error al enviar la solicitud. Por favor, inténtalo de nuevo más tarde.' });
    }
  });

  // API Route for User Registration
  app.post('/api/register', async (req, res) => {
    const { name, email, password } = req.body;

    console.log('Received registration request:', { name, email });

    // In a real app, you would save the user to a database here.
    // For now, we'll just simulate success and send an email if SMTP is configured.

    const hasCredentials = process.env.SMTP_USER && process.env.SMTP_PASS;

    if (!hasCredentials) {
      console.warn('SMTP credentials missing. Registration logged but no email sent.');
      return res.json({ 
        success: true, 
        message: 'Cuenta creada (Modo Demo: Configura SMTP para enviar correos de bienvenida).' 
      });
    }

    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      const mailOptions = {
        from: `"HAVEALL Auth" <${process.env.SMTP_USER}>`,
        to: email,
        subject: `Bienvenido a HAVEALL, ${name}`,
        text: `Hola ${name},\n\nTu cuenta ha sido creada con éxito. Gracias por unirte a HAVEALL.\n\nSaludos,\nEl equipo de HAVEALL`,
        html: `
          <h3>Bienvenido a HAVEALL</h3>
          <p>Hola <strong>${name}</strong>,</p>
          <p>Tu cuenta ha sido creada con éxito. Gracias por unirte a HAVEALL.</p>
          <p>Saludos,<br>El equipo de HAVEALL</p>
        `,
      };

      await transporter.sendMail(mailOptions);
      res.json({ success: true, message: 'Cuenta creada con éxito. Se ha enviado un correo de bienvenida.' });
    } catch (error) {
      console.error('Error sending welcome email:', error);
      res.json({ success: true, message: 'Cuenta creada, pero hubo un error al enviar el correo de bienvenida.' });
    }
  });

  // API Route for User Login (Demo)
  app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;
    console.log('Received login request:', { email });
    
    // Simple demo logic
    if (email && password) {
      res.json({ success: true, message: 'Sesión iniciada con éxito (Modo Demo).' });
    } else {
      res.status(400).json({ success: false, message: 'Email and password are required.' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
