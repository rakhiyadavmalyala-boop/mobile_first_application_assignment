import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import axios from 'axios';

export interface SendEmailOptions {
  to: string;
  subject: string;
  text?: string;
  html?: string;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter | null = null;

  constructor(private configService: ConfigService) {
    this.initTransporter();
  }

  private initTransporter() {
    const provider = this.configService.get<string>('EMAIL_PROVIDER', 'console');
    if (provider === 'smtp') {
      const host = this.configService.get<string>('SMTP_HOST');
      const port = this.configService.get<number>('SMTP_PORT', 587);
      const user = this.configService.get<string>('SMTP_USER');
      const pass = this.configService.get<string>('SMTP_PASS');

      if (host && user && pass) {
        this.transporter = nodemailer.createTransport({
          host,
          port,
          secure: port === 465,
          auth: { user, pass },
        });
        this.logger.log(`SMTP Email transporter initialized (${host}:${port})`);
      }
    }
  }

  async sendEmail(options: SendEmailOptions): Promise<boolean> {
    const provider = this.configService.get<string>('EMAIL_PROVIDER', 'console');
    const from = this.configService.get<string>(
      'EMAIL_FROM',
      'TaskMaster <notifications@taskmaster.app>',
    );

    // Resend Provider
    if (provider === 'resend') {
      const apiKey = this.configService.get<string>('RESEND_API_KEY');
      if (apiKey) {
        try {
          await axios.post(
            'https://api.resend.com/emails',
            {
              from,
              to: [options.to],
              subject: options.subject,
              html: options.html || options.text,
              text: options.text,
            },
            {
              headers: {
                Authorization: `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
              },
            },
          );
          this.logger.log(`Email successfully sent via Resend to ${options.to}`);
          return true;
        } catch (error) {
          this.logger.error(`Resend API Error: ${error?.response?.data || error.message}`);
        }
      }
    }

    // SendGrid Provider
    if (provider === 'sendgrid') {
      const apiKey = this.configService.get<string>('SENDGRID_API_KEY');
      if (apiKey) {
        try {
          await axios.post(
            'https://api.sendgrid.com/v3/mail/send',
            {
              personalizations: [{ to: [{ email: options.to }] }],
              from: { email: from.includes('<') ? from.match(/<([^>]+)>/)[1] : from },
              subject: options.subject,
              content: [
                {
                  type: 'text/html',
                  value: options.html || options.text || '',
                },
              ],
            },
            {
              headers: {
                Authorization: `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
              },
            },
          );
          this.logger.log(`Email successfully sent via SendGrid to ${options.to}`);
          return true;
        } catch (error) {
          this.logger.error(`SendGrid API Error: ${error?.response?.data || error.message}`);
        }
      }
    }

    // SMTP / Nodemailer Provider
    if (this.transporter) {
      try {
        await this.transporter.sendMail({
          from,
          to: options.to,
          subject: options.subject,
          text: options.text,
          html: options.html,
        });
        this.logger.log(`Email successfully sent via SMTP to ${options.to}`);
        return true;
      } catch (error) {
        this.logger.error(`SMTP Email Error: ${error.message}`);
      }
    }

    // Console / Development Mock Fallback
    this.logger.log(`
═══════════════════════════════════════════════════════════════════════════
📧 [DEV EMAIL DISPATCHED]
To: ${options.to}
From: ${from}
Subject: ${options.subject}
Body (Preview):
${options.text || options.html?.replace(/<[^>]*>?/gm, ' ').substring(0, 200)}...
═══════════════════════════════════════════════════════════════════════════
    `);
    return true;
  }

  async sendTaskCreatedEmail(
    toEmail: string,
    userName: string,
    task: { title: string; priority: string; dueDate?: Date | string; location?: string },
  ) {
    const formattedDate = task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date';
    const subject = `✨ Task Created: "${task.title}"`;
    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f172a; color: #f8fafc; padding: 24px; border-radius: 12px;">
        <h2 style="color: #6366f1; margin-top: 0;">TaskMaster Notification</h2>
        <p>Hi <strong>${userName || 'there'}</strong>,</p>
        <p>Your new task has been created successfully!</p>
        <div style="background: #1e293b; border-left: 4px solid #6366f1; padding: 16px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin: 0 0 10px 0; color: #ffffff;">${task.title}</h3>
          <p style="margin: 4px 0; color: #94a3b8;"><strong>Priority:</strong> <span style="color: #f59e0b; text-transform: uppercase;">${task.priority}</span></p>
          <p style="margin: 4px 0; color: #94a3b8;"><strong>Due Date:</strong> ${formattedDate}</p>
          ${task.location ? `<p style="margin: 4px 0; color: #94a3b8;"><strong>Location:</strong> 📍 ${task.location}</p>` : ''}
        </div>
        <p style="color: #64748b; font-size: 13px; margin-top: 24px;">Stay productive,<br/>The TaskMaster Team</p>
      </div>
    `;
    return this.sendEmail({ to: toEmail, subject, html, text: `Task created: ${task.title}` });
  }

  async sendTaskCompletedEmail(
    toEmail: string,
    userName: string,
    task: { title: string; priority: string; location?: string },
  ) {
    const subject = `🎉 Task Completed: "${task.title}"`;
    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f172a; color: #f8fafc; padding: 24px; border-radius: 12px;">
        <h2 style="color: #10b981; margin-top: 0;">Great Job! Task Completed 🏆</h2>
        <p>Hi <strong>${userName || 'there'}</strong>,</p>
        <p>You just marked the following task as <strong>Completed</strong>:</p>
        <div style="background: #1e293b; border-left: 4px solid #10b981; padding: 16px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin: 0 0 10px 0; color: #ffffff; text-decoration: line-through;">${task.title}</h3>
          <p style="margin: 4px 0; color: #94a3b8;"><strong>Status:</strong> <span style="color: #10b981; font-weight: bold;">COMPLETED</span></p>
          ${task.location ? `<p style="margin: 4px 0; color: #94a3b8;"><strong>Location:</strong> 📍 ${task.location}</p>` : ''}
        </div>
        <p style="color: #64748b; font-size: 13px; margin-top: 24px;">Keep up the momentum!<br/>The TaskMaster Team</p>
      </div>
    `;
    return this.sendEmail({ to: toEmail, subject, html, text: `Task completed: ${task.title}` });
  }
}
