// SMS Service — Fallback messaging when push notifications fail
import { ApiResponse, EmergencyContact, EmergencyIncident } from '../types';

// SMS Gateway Configuration
// In production: configure with Twilio, Vonage, or similar provider
const SMS_CONFIG = {
  provider: process.env.EXPO_PUBLIC_SMS_PROVIDER || 'twilio',
  apiKey: process.env.EXPO_PUBLIC_SMS_API_KEY || '',
  fromNumber: process.env.EXPO_PUBLIC_SMS_FROM_NUMBER || '',
  baseUrl: process.env.EXPO_PUBLIC_SMS_BASE_URL || 'https://api.twilio.com',
};

// ─── Send Emergency SMS ───────────────────────────────────────────────────────

export async function sendEmergencySMS(
  contacts: EmergencyContact[],
  incident: EmergencyIncident,
  userName: string
): Promise<ApiResponse<{ sent: number; failed: number }>> {
  let sent = 0;
  let failed = 0;

  const message = buildEmergencyMessage(userName, incident);

  for (const contact of contacts) {
    try {
      await sendSingleSMS(contact.phone, message);
      sent++;
    } catch {
      failed++;
      console.warn(`[SMS] Failed to send to ${contact.name} (${contact.phone})`);
    }
  }

  return {
    success: failed === 0,
    data: { sent, failed },
    message: `SMS sent to ${sent} contacts. ${failed > 0 ? `${failed} failed.` : ''}`,
  };
}

// ─── Send SMS Fallback (when push fails) ──────────────────────────────────────

export async function sendSMSFallback(
  contact: EmergencyContact,
  incidentId: string,
  userName: string,
  locationUrl: string
): Promise<ApiResponse<void>> {
  try {
    const message =
      `🚨 TEKAN EMERGENCY ALERT 🚨\n\n` +
      `${userName} has activated an emergency.\n` +
      `Live location: ${locationUrl}\n` +
      `Incident: ${incidentId.slice(0, 8)}\n\n` +
      `Please respond immediately.`;

    await sendSingleSMS(contact.phone, message);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// ─── Send Status Update SMS ───────────────────────────────────────────────────

export async function sendStatusSMS(
  contactPhone: string,
  userName: string,
  status: string
): Promise<ApiResponse<void>> {
  try {
    const statusMessages: Record<string, string> = {
      responding: `Update: Help is on the way to ${userName}. A responder is heading to their location.`,
      resolved: `Update: ${userName}'s emergency has been resolved.`,
      cancelled: `Update: ${userName}'s emergency was cancelled.`,
    };

    const message = statusMessages[status] || `Update: ${userName}'s emergency status is now "${status}".`;
    await sendSingleSMS(contactPhone, message);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// ─── Build Emergency Message ──────────────────────────────────────────────────

function buildEmergencyMessage(
  userName: string,
  incident: EmergencyIncident
): string {
  const mapsUrl = `https://maps.google.com/?q=${incident.location.latitude},${incident.location.longitude}`;

  return (
    `🚨 TEKAN EMERGENCY 🚨\n\n` +
    `${userName} needs immediate help!\n\n` +
    `📍 Location: ${incident.location.address || 'See map link'}\n` +
    `🗺️ ${mapsUrl}\n\n` +
    `Incident ID: ${incident.id.slice(0, 8)}\n` +
    `Started: ${new Date(incident.startedAt).toLocaleString()}\n\n` +
    `Please respond immediately or call emergency services.`
  );
}

// ─── Send Single SMS (via gateway) ────────────────────────────────────────────

async function sendSingleSMS(to: string, message: string): Promise<void> {
  // In production: make actual HTTP request to SMS gateway
  //
  // Example with Twilio:
  // await fetch(`${SMS_CONFIG.baseUrl}/2010-04-01/Accounts/${SMS_CONFIG.apiKey}/Messages.json`, {
  //   method: 'POST',
  //   headers: {
  //     'Authorization': 'Basic ' + btoa(`${SMS_CONFIG.apiKey}:${SMS_CONFIG.apiSecret}`),
  //     'Content-Type': 'application/x-www-form-urlencoded',
  //   },
  //   body: new URLSearchParams({ From: SMS_CONFIG.fromNumber, To: to, Body: message }),
  // });

  console.log(`[SMS] Sending to ${to}:`, message.slice(0, 50) + '...');

  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 300));
}

// ─── SMS Delivery Status ──────────────────────────────────────────────────────

export async function getSMSDeliveryStatus(
  messageId: string
): Promise<ApiResponse<'delivered' | 'pending' | 'failed'>> {
  try {
    // In production: query Twilio for delivery status
    return { success: true, data: 'delivered' };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
