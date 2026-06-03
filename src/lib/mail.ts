"use server";

import "server-only";

import nodemailer from "nodemailer";

function getSmtpConfig() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const port = Number.parseInt(process.env.SMTP_PORT ?? "587", 10);

  if (!host || !user || !pass) {
    throw new Error(
      "Configuration SMTP incomplète (SMTP_HOST, SMTP_USER, SMTP_PASS).",
    );
  }

  return {
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
    from: process.env.SMTP_FROM ?? user,
  };
}

export async function createMailTransporter() {
  const config = getSmtpConfig();
  const { from, ...transportOptions } = config;
  return {
    transporter: nodemailer.createTransport(transportOptions),
    from,
  };
}
