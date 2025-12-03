# Feature: Follow-Up Scheduling

This document outlines the backend implementation required for the lead follow-up scheduling feature in PropSync CRM.

## 1. Database Schema Changes (Prisma)

The `Lead` model needs a new field to store the scheduled follow-up date and time.

**File:** `prisma/schema.prisma`

```prisma
model Lead {
  // ... existing fields
  name             String
  phone            String
  email            String?
  status           LeadStatus @default(NEW)
  // ... etc.

  // Add this new field
  followUpAt       DateTime? // Stores the scheduled follow-up date in UTC
}

model Activity {
  // ... existing fields
  
  // Update the ActivityType enum if you manage it in Prisma
}

enum ActivityType {
  // ... existing types
  CALL
  WHATSAPP
  NOTE
  
  // Add these new types
  FOLLOWUP_SCHEDULED
  FOLLOWUP_CLEARED
}
```

After updating the schema, run a migration:
```bash
npx prisma migrate dev --name add_lead_followup_date
```

## 2. API Endpoints

Two new endpoints are required to manage follow-ups for a lead.

### 2.1. Set/Update a Follow-Up

This endpoint creates or updates the follow-up date for a lead. When called, it should also:
1.  Create an `Activity` of type `FOLLOWUP_SCHEDULED`.
2.  Schedule a reminder job in the queue (BullMQ).

- **Endpoint:** `POST /api/leads/:leadId/followup`
- **Auth:** Required (JWT, user must have access to the lead)
- **Request Body:**
  ```json
  {
    "followUpAt": "2025-12-25T10:30:00.000Z" // ISO 8601 string in UTC
  }
  ```
- **Controller Logic (`setFollowUp`):**
  1.  Validate that `:leadId` and `followUpAt` are provided and valid.
  2.  Find the `Lead` by its ID. Ensure the authenticated user has permission.
  3.  Update the lead record: `prisma.lead.update({ where: { id: leadId }, data: { followUpAt } })`.
  4.  Create a corresponding activity log: `prisma.activity.create({ data: { leadId, userId, type: 'FOLLOWUP_SCHEDULED', details: 'Follow-up set for...' } })`.
  5.  **Schedule Reminder Job:** Add a job to the BullMQ queue.
      ```typescript
      import { followUpQueue } from '../queues/followUpQueue';
      
      const delay = new Date(followUpAt).getTime() - Date.now();
      if (delay > 0) {
          await followUpQueue.add('sendFollowUpReminder', 
              { leadId, userId }, 
              { delay, jobId: `followup-${leadId}` } // Use a predictable jobId to prevent duplicates
          );
      }
      ```
- **Response (200 OK):** Return the updated lead object.
  ```json
  {
      "id": "lead_1",
      "name": "Aarav Sharma",
      // ... other lead fields
      "followUpAt": "2025-12-25T10:30:00.000Z"
  }
  ```

### 2.2. Clear a Follow-Up

This endpoint removes the follow-up date from a lead. When called, it should also:
1.  Create an `Activity` of type `FOLLOWUP_CLEARED`.
2.  Remove any scheduled reminder job from the queue.

- **Endpoint:** `DELETE /api/leads/:leadId/followup`
- **Auth:** Required
- **Controller Logic (`clearFollowUp`):**
  1.  Validate `:leadId`.
  2.  Find the `Lead` and check permissions.
  3.  Update the lead record: `prisma.lead.update({ where: { id: leadId }, data: { followUpAt: null } })`.
  4.  Create a `FOLLOWUP_CLEARED` activity log.
  5.  **Remove Reminder Job:** Remove the corresponding job from the queue.
      ```typescript
      import { followUpQueue } from '../queues/followUpQueue';
      
      const job = await followUpQueue.getJob(`followup-${leadId}`);
      if (job) {
          await job.remove();
      }
      ```
- **Response (200 OK):** Return the updated lead object with `followUpAt: null`.

## 3. Reminder Job Queue (BullMQ)

A queue is needed to handle sending reminders at the scheduled time.

### 3.1. Queue Definition

**File:** `src/queues/followUpQueue.ts`
```typescript
import { Queue } from 'bullmq';

export const followUpQueue = new Queue('follow-ups', {
    connection: {
        host: process.env.REDIS_HOST,
        port: process.env.REDIS_PORT,
    },
});
```

### 3.2. Worker Process

**File:** `src/workers/followUpWorker.ts`
```typescript
import { Worker } from 'bullmq';
import { sendPushNotification, sendEmail } from '../services/notificationService';

const worker = new Worker('follow-ups', async job => {
    const { leadId, userId } = job.data;
    
    console.log(`Processing follow-up reminder for lead ${leadId}`);
    
    // 1. Fetch lead and user details from DB
    // const lead = await prisma.lead.findUnique({ where: { id: leadId } });
    // const user = await prisma.user.findUnique({ where: { id: userId } });

    // 2. Send notifications
    // if (user.fcmToken) {
    //    await sendPushNotification(user.fcmToken, `Reminder: Follow up with ${lead.name}`);
    // }
    // if (user.email) {
    //    await sendEmail(user.email, 'Follow-up Reminder', `...`);
    // }

    // Optional: Create a "REMINDER_SENT" activity
}, {
    connection: {
        host: process.env.REDIS_HOST,
        port: process.env.REDIS_PORT,
    },
});

console.log('Follow-up worker started...');
```

## 4. Environment Variables

Ensure your backend's `.env` file includes Redis connection details.

```ini
# .env.example

DATABASE_URL="postgresql://..."

# Redis for BullMQ
REDIS_HOST=localhost
REDIS_PORT=6379
```
