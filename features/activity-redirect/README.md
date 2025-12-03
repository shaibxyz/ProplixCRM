# Feature: Actionable Activity Timeline

This document outlines the implementation of the actionable activity timeline feature for the PropSync CRM.

## 1. Feature Overview

The activity timeline for each lead is enhanced to be interactive. Users can now perform actions directly from the timeline, such as opening a WhatsApp chat, initiating a call, or playing a call recording. Every action taken is logged on the server for auditing purposes.

## 2. Backend Implementation (API Contract)

The backend must expose the following endpoints.

### 2.1. Get Lead Activities

This endpoint retrieves all activities for a specific lead, enriching them with data needed for frontend actions.

- **Endpoint:** `GET /api/leads/:leadId/activities`
- **Auth:** Required (JWT)
- **Response (200 OK):**
  ```json
  {
    "activities": [
      {
        "id": "act_1",
        "type": "CALL",
        "timestamp": "2025-11-17T10:00:00+05:30",
        "details": "Called the client. Discussed about the 3BHK flat.",
        "user": { "id": "user_1", "name": "Ravi Kumar" },
        "callDuration": 5,
        "recording_presigned_url": "https://s3.ap-south-1.amazonaws.com/bucket/recording.mp3?AWSAccessKeyId=...",
        "can_open_whatsapp": true
      },
      {
        "id": "act_2",
        "type": "WHATSAPP",
        "timestamp": "2025-11-16T15:30:00+05:30",
        "details": "Sent brochure on WhatsApp. Client confirmed receipt.",
        "user": { "id": "user_1", "name": "Ravi Kumar" },
        "can_open_whatsapp": true
      }
    ]
  }
  ```
- **Implementation Notes:**
    - The `recording_presigned_url` should be generated on-the-fly for call activities that have a recording stored in an S3-compatible service. The URL should have a short expiry (e.g., 5-10 minutes).
    - `can_open_whatsapp` is a boolean flag indicating if the lead's phone number is valid for initiating a WhatsApp chat. This is determined by checking if `phone_e164` exists and is valid.

### 2.2. Log Activity Action

This endpoint logs that a user has performed an action on an activity.

- **Endpoint:** `POST /api/activities/:activityId/action`
- **Auth:** Required (JWT)
- **Request Body:**
  ```json
  {
    "action": "open_whatsapp" | "play_recording" | "open_call_dialer",
    "meta": { 
      "platform": "web", 
      "userAgent": "Mozilla/5.0..."
    }
  }
  ```
- **Response (200 OK):**
  ```json
  { "ok": true }
  ```
- **Implementation Notes:**
    - The server should validate that the authenticated user has permission to interact with the lead associated with the activity.
    - A new record should be created in the `AuditLog` table containing the `userId`, `activityId`, `action`, `meta` data, and a timestamp.

### 2.3. Incoming WhatsApp Webhook

- **Endpoint:** `POST /api/integrations/whatsapp/webhook`
- **Auth:** Webhook secret validation
- **Behavior:**
    1.  Parse the incoming payload from Twilio/Meta.
    2.  Extract the sender's phone number.
    3.  Normalize the phone number to E.164 format.
    4.  Look up the `Lead` in the database using the `phone_e164` field.
    5.  If a lead is found, create a new `Activity` of type `WHATSAPP` with the message content and link it to the lead.
    6.  Return a `200 OK` response to the webhook provider.

## 3. Environment Variables

The following environment variables need to be added to your backend's `.env` file.

```ini
# .env.example

# S3-compatible storage for call recordings
S3_ENDPOINT=
S3_REGION=
S3_ACCESS_KEY_ID=
S3_SECRET_ACCESS_KEY=
S3_BUCKET_NAME=

# Twilio/Meta WhatsApp Integration
WHATSAPP_PROVIDER=
WHATSAPP_API_KEY=
WHATSAPP_WEBHOOK_SECRET=
```

## 4. Local Testing & Validation

### Setup

1.  **Database:** Ensure your PostgreSQL database is running. Apply the new Prisma migrations:
    ```bash
    npx prisma migrate dev --name init_activity_actions
    ```
2.  **Backend:** Start the backend server.
3.  **Frontend:** Open `index.html` in your browser.
4.  **Webhook Tunneling (for WhatsApp):** Use a tool like `ngrok` to expose your local backend to the internet.
    ```bash
    ngrok http 3000 
    ```
    Update your WhatsApp provider's webhook URL with the ngrok URL (e.g., `https://<random-string>.ngrok.io/api/integrations/whatsapp/webhook`).

### Verification Commands (cURL)

**1. Log an Action:**
```bash
curl -X POST http://localhost:3000/api/activities/act_1/action \
-H "Content-Type: application/json" \
-H "Authorization: Bearer YOUR_JWT_TOKEN" \
-d '{
  "action": "open_whatsapp",
  "meta": { "platform": "web" }
}'
```
*Expected: `{"ok":true}` and a new entry in the `AuditLog` table.*

### Smoke Test Checklist

- [ ] **Load Lead Detail:** Open a lead's detail view. Verify the activity timeline loads correctly.
- [ ] **WhatsApp Action:**
    - [ ] Find an activity of type `WHATSAPP` or a `CALL` from a valid number.
    - [ ] Click the "Open Chat" or "WhatsApp" button.
    - [ ] Verify a new browser tab opens to `web.whatsapp.com` with the correct phone number pre-filled.
    - [ ] Check the browser's developer console on the CRM tab to confirm the "Action logged" message appears.
    - [ ] Check the `AuditLog` table in the database for a new `open_whatsapp` entry.
- [ ] **Call Action (Mobile Web):**
    - [ ] Open the web app on a mobile device.
    - [ ] Click the "Call" button on an activity.
    - [ ] Verify the phone's native dialer app opens with the lead's number.
    - [ ] Check the database for a new `open_call_dialer` audit log.
- [ ] **Play Recording Action:**
    - [ ] Find a call activity that has a recording.
    - [ ] Click the "Play Recording" button.
    - [ ] Verify the audio player modal appears and you can play the audio.
    - [ ] Check the database for a new `play_recording` audit log.

