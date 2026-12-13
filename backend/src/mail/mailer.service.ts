import { Injectable, Logger } from '@nestjs/common';
import nodemailer from 'nodemailer';
import { AppConfig } from '../config/app-config.js';

export interface Mail {
  to: string;
  subject: string;
  text: string;
}

/** Envío por SMTP con el servidor que indique SMTP_URL. Solo texto plano: nada que escapar ni imágenes de seguimiento. */
@Injectable()
export class MailerService {
  private readonly logger = new Logger(MailerService.name);
  private readonly transport;

  constructor(private readonly config: AppConfig) {
    this.transport =
      config.mail.transport === 'smtp'
        ? nodemailer.createTransport({
            url: config.mail.url,
            connectionTimeout: 10_000,
            greetingTimeout: 10_000,
            socketTimeout: 20_000,
            disableFileAccess: true,
            disableUrlAccess: true,
          })
        : null;
  }

  async send(mail: Mail): Promise<void> {
    if (this.transport)
      await this.transport.sendMail({ from: this.config.mail.from, ...mail }).catch((err: Error) => {
        // El error de SMTP cita al destinatario, y acabaría en el registro y en el historial de fallos.
        throw new Error(err.message.replace(/[^\s<>"']+@[^\s<>"']+/g, '[dirección]'));
      });
    // Solo fuera de producción (AppConfig lo impide): el enlace queda a la vista.
    else if (this.config.mail.transport === 'log') this.logger.log({ mail }, 'Correo (no enviado)');
    else throw new Error('El correo no está configurado');
  }
}
