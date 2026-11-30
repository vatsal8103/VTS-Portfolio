import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';

// Rate limiting - simple in-memory store (use Redis in production)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000; // 15 minutes
  const maxRequests = 5; // 5 requests per window

  const record = rateLimitStore.get(ip);
  if (!record || now > record.resetTime) {
    rateLimitStore.set(ip, { count: 1, resetTime: now + windowMs });
    return true;
  }

  if (record.count >= maxRequests) {
    return false;
  }

  record.count++;
  return true;
}

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return request.headers.get('x-real-ip') || 'unknown';
}

// Simple honeypot validation
function validateHoneypot(formData: FormData): boolean {
  const honeypot = formData.get('website') as string;
  return !honeypot || honeypot === '';
}

// Sanitize input to prevent injection
function sanitizeInput(input: string): string {
  return input
    .replace(/[<>]/g, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+=/gi, '')
    .trim();
}

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const ip = getClientIp(request);
    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { success: false, message: 'Too many requests. Please try again later.' },
        { status: 429 }
      );
    }

    // Parse form data
    const formData = await request.formData();

    // Honeypot check
    if (!validateHoneypot(formData)) {
      // Silently succeed to not reveal honeypot
      return NextResponse.json({ success: true });
    }

    // Extract and sanitize fields
    const name = sanitizeInput(formData.get('name') as string);
    const email = sanitizeInput(formData.get('email') as string);
    const projectType = sanitizeInput(formData.get('projectType') as string);
    const budget = sanitizeInput(formData.get('budget') as string);
    const timeline = sanitizeInput(formData.get('timeline') as string);
    const message = sanitizeInput(formData.get('message') as string);

    // Validation
    const errors: Record<string, string> = {};

    if (!name || name.length < 2) {
      errors.name = 'Name must be at least 2 characters';
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Please enter a valid email address';
    }
    if (!projectType) {
      errors.projectType = 'Please select a project type';
    }
    if (!message || message.length < 20) {
      errors.message = 'Message must be at least 20 characters';
    }
    if (message.length > 5000) {
      errors.message = 'Message is too long (max 5000 characters)';
    }

    if (Object.keys(errors).length > 0) {
      return NextResponse.json(
        { success: false, errors, message: 'Validation failed' },
        { status: 400 }
      );
    }

    // Check if Resend is configured
    if (!process.env.RESEND_API_KEY || !process.env.CONTACT_EMAIL) {
      console.warn('Resend not configured, simulating success');
      // In development, simulate success
      if (process.env.NODE_ENV === 'development') {
        return NextResponse.json({ success: true, message: 'Message sent (dev mode)' });
      }
      return NextResponse.json(
        { success: false, message: 'Email service not configured' },
        { status: 503 }
      );
    }

    // Initialize Resend with API key (lazy initialization)
    const resend = new Resend(process.env.RESEND_API_KEY);

    // Format project type for display
    const projectTypeLabels: Record<string, string> = {
      'web-app': 'Web Application',
      'website': 'Marketing Website',
      'ecommerce': 'E-commerce',
      'dashboard': 'Dashboard/SaaS',
      'mobile': 'Mobile App',
      'other': 'Other',
    };

    const budgetLabels: Record<string, string> = {
      '5k-15k': '$5,000 - $15,000',
      '15k-30k': '$15,000 - $30,000',
      '30k-50k': '$30,000 - $50,000',
      '50k-100k': '$50,000 - $100,000',
      '100k+': '$100,000+',
    };

    const timelineLabels: Record<string, string> = {
      'asap': 'ASAP',
      '1-2-months': '1-2 months',
      '3-6-months': '3-6 months',
      '6-months+': '6+ months',
      'flexible': 'Flexible',
    };

    // Send email via Resend
    const { data, error } = await resend.emails.send({
      from: process.env.CONTACT_FROM_EMAIL || 'Contact Form <onboarding@resend.dev>',
      to: process.env.CONTACT_EMAIL,
      replyTo: email,
      subject: `New Project Inquiry: ${projectTypeLabels[projectType] || projectType}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1a1a; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: #fafafa; border-radius: 16px; padding: 32px; border: 1px solid #e5e5e5;">
            <h1 style="margin: 0 0 24px; font-size: 24px; font-weight: 600; color: #1a1a1a;">New Project Inquiry</h1>

            <div style="margin-bottom: 24px; padding: 16px; background: #fff; border-radius: 8px; border: 1px solid #e5e5e5;">
              <p style="margin: 0 0 8px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em; color: #666;">Name</p>
              <p style="margin: 0; font-size: 16px;">${name}</p>
            </div>

            <div style="margin-bottom: 24px; padding: 16px; background: #fff; border-radius: 8px; border: 1px solid #e5e5e5;">
              <p style="margin: 0 0 8px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em; color: #666;">Email</p>
              <p style="margin: 0; font-size: 16px;"><a href="mailto:${email}" style="color: #2563eb; text-decoration: none;">${email}</a></p>
            </div>

            <div style="margin-bottom: 24px; padding: 16px; background: #fff; border-radius: 8px; border: 1px solid #e5e5e5;">
              <p style="margin: 0 0 8px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em; color: #666;">Project Type</p>
              <p style="margin: 0; font-size: 16px;">${projectTypeLabels[projectType] || projectType}</p>
            </div>

            ${budget ? `
            <div style="margin-bottom: 24px; padding: 16px; background: #fff; border-radius: 8px; border: 1px solid #e5e5e5;">
              <p style="margin: 0 0 8px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em; color: #666;">Budget Range</p>
              <p style="margin: 0; font-size: 16px;">${budgetLabels[budget] || budget}</p>
            </div>
            ` : ''}

            ${timeline ? `
            <div style="margin-bottom: 24px; padding: 16px; background: #fff; border-radius: 8px; border: 1px solid #e5e5e5;">
              <p style="margin: 0 0 8px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em; color: #666;">Timeline</p>
              <p style="margin: 0; font-size: 16px;">${timelineLabels[timeline] || timeline}</p>
            </div>
            ` : ''}

            <div style="padding: 16px; background: #fff; border-radius: 8px; border: 1px solid #e5e5e5;">
              <p style="margin: 0 0 8px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em; color: #666;">Message</p>
              <p style="margin: 0; font-size: 16px; white-space: pre-wrap;">${message}</p>
            </div>

            <div style="margin-top: 24px; padding-top: 24px; border-top: 1px solid #e5e5e5; font-size: 12px; color: #999;">
              <p style="margin: 0;">Sent from portfolio contact form</p>
              <p style="margin: 8px 0 0;">IP: ${ip}</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
New Project Inquiry

Name: ${name}
Email: ${email}
Project Type: ${projectTypeLabels[projectType] || projectType}
${budget ? `Budget: ${budgetLabels[budget] || budget}` : ''}
${timeline ? `Timeline: ${timelineLabels[timeline] || timeline}` : ''}

Message:
${message}

---
Sent from portfolio contact form
IP: ${ip}
      `,
    });

    if (error) {
      console.error('Resend error:', error);
      return NextResponse.json(
        { success: false, message: 'Failed to send email' },
        { status: 500 }
      );
    }

    console.log('Email sent:', data?.id);

    // Send confirmation email to user (optional)
    if (process.env.SEND_CONFIRMATION === 'true') {
      await resend.emails.send({
        from: process.env.CONTACT_FROM_EMAIL || 'Contact Form <onboarding@resend.dev>',
        to: email,
        subject: 'Thanks for reaching out!',
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
          </head>
          <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1a1a; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: #fafafa; border-radius: 16px; padding: 32px; border: 1px solid #e5e5e5;">
              <h1 style="margin: 0 0 16px; font-size: 24px; font-weight: 600; color: #1a1a1a;">Thanks for reaching out, ${name}!</h1>
              <p style="margin: 0 0 16px; font-size: 16px; color: #444;">I've received your message about "${projectTypeLabels[projectType] || projectType}" and will get back to you within 24 hours.</p>
              <p style="margin: 0; font-size: 14px; color: #666;">In the meantime, feel free to check out my <a href="https://yourdomain.com/work" style="color: #2563eb;">recent work</a> or <a href="https://yourdomain.com/insights" style="color: #2563eb;">latest articles</a>.</p>
            </div>
          </body>
          </html>
        `,
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Message sent successfully! I\'ll get back to you within 24 hours.',
    });
  } catch (error) {
    console.error('Contact API error:', error);
    return NextResponse.json(
      { success: false, message: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}