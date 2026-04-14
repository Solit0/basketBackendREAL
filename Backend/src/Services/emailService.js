// 🔴 1. Carga de variables de entorno
require('dotenv').config();
const nodemailer = require('nodemailer');

/**
 * Servicio de envío de recibos
 */
const enviarReciboCompra = async (emailDestino, nombreUsuario, detallesBoleto) => {
    
    // 🔴 2. LOGS DE DIAGNÓSTICO (Para ver en la consola de Render)
    console.log("=== [DEBUG] INTENTO DE ENVÍO DE CORREO ===");
    console.log("GMAIL_USER:", process.env.GMAIL_USER ? "Cargado ✅" : "VACÍO ❌");
    console.log("GMAIL_PASSWORD:", process.env.GMAIL_PASSWORD ? "Cargado ✅" : "VACÍO ❌");
    console.log("Destinatario:", emailDestino);
    console.log("==========================================");

    // 🔴 3. VALIDACIÓN PREVIA
    if (!process.env.GMAIL_USER || !process.env.GMAIL_PASSWORD) {
        throw new Error("Las credenciales de Gmail no están configuradas en las variables de entorno.");
    }

    try {
        // 🔴 4. TRANSPORTER DENTRO DE LA FUNCIÓN (Para asegurar lectura de variables en Runtime)
        const transporter = nodemailer.createTransport({
            host: 'smtp.gmail.com',
            port: 587,
            secure: false, // TLS
            auth: {
                user: process.env.GMAIL_USER, // Usamos los nombres que tienes en Render
                pass: process.env.GMAIL_PASSWORD,
            },
            // Configuración específica para evitar errores en redes de nube (Render)
            connectionTimeout: 10000,
            socketTimeout: 10000,
            dnsTimeout: 10000,
            family: 4, // Forzamos IPv4 para evitar ENETUNREACH
            tls: {
                servername: 'smtp.gmail.com',
                rejectUnauthorized: false // Evita bloqueos por certificados locales
            },
            debug: true, // Habilita logs detallados de la conexión SMTP
            logger: true  // Muestra el intercambio de mensajes en la consola
        });

        const htmlContent = `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
                <div style="background-color: #4f46e5; padding: 20px; text-align: center; color: white;">
                    <h1 style="margin: 0; font-size: 24px;">¡Gracias por tu compra, ${nombreUsuario}!</h1>
                </div>
                <div style="padding: 20px; color: #374151;">
                    <p style="font-size: 16px;">Tus lugares están asegurados. Aquí tienes los detalles oficiales de tu reserva:</p>
                    
                    <div style="background-color: #f3f4f6; padding: 15px; border-radius: 6px; margin: 20px 0;">
                        <ul style="list-style: none; padding: 0; margin: 0; font-size: 15px;">
                            <li style="margin-bottom: 10px;">🏀 <strong>Encuentro:</strong> ${detallesBoleto.partido}</li>
                            <li style="margin-bottom: 10px;">🎟️ <strong>Zona:</strong> ${detallesBoleto.zona}</li>
                            <li style="margin-bottom: 10px;">👥 <strong>Cantidad:</strong> ${detallesBoleto.cantidad} boleto(s)</li>
                            <li>💳 <strong>Total Pagado:</strong> $${detallesBoleto.total} USD</li>
                        </ul>
                    </div>
                    
                    <p style="font-size: 14px; color: #6b7280;">Por favor, presenta este correo (digital o impreso) en la entrada el día del evento.</p>
                </div>
            </div>
        `;

        // 🔴 5. ENVÍO REAL
        const info = await transporter.sendMail({
            from: `"Taquilla BasketPro" <${process.env.GMAIL_USER}>`,
            to: emailDestino,
            subject: '🎟️ Tu recibo oficial de BasketPro',
            html: htmlContent
        });

        console.log(`📧 [EMAIL SERVICE] Recibo enviado correctamente a: ${emailDestino}`);
        return info;

    } catch (error) {
        console.error("❌ [EMAIL SERVICE ERROR] Falló el envío del correo:", error);
        throw error;
    }
};

module.exports = { 
    enviarReciboCompra 
};