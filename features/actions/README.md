# Feature: Action Scheduling

This document outlines the backend implementation required for the lead action scheduling feature in PropSync CRM.

## 1. Database Schema Changes (Prisma)

The `Lead` model needs a field to store the scheduled action date. The `Activity` model will store the details of the scheduled action.

**File:** `prisma/schema.prisma`

```prisma
model Lead {
  // ... existing fields
  name             String
  phone            String
  email            String?
  status           LeadStatus @default(NEW)
  // ... etc.

  // This field stores the date of the next scheduled action
  followUpAt       DateTime? // Stores the scheduled date in UTC
}

model Activity {
  // ... existing fields
  
  // No changes needed if ActivityType enum is flexible
}

enum ActivityType {
  // ... existing types
  CALL
  WHATSAPP
  NOTE
  
  // These types are used to log the scheduling action itself
  FOLLOWUP_SCHEDULED // Renamed to ACTION_SCHEDULED in UI, but can keep type for consistency
  FOLLOWUP_CLEARED   // Renamed to ACTION_CLEARED in UI
}
```

After updating the schema, run a migration:
```bash
npx prisma migrate dev --name add_lead_followup_date
```

## 2. API Endpoints

Two endpoints are required to manage scheduled actions for a lead.

### 2.1. Set/Update a Scheduled Action

This endpoint creates or updates the action date for a lead. When called, it should also:
1.  Create an `Activity` of type `FOLLOWUP_SCHEDULED` with details of the action.
2.  Schedule a reminder job in a queue (e.g., BullMQ).

- **Endpoint:** `POST /api/leads/:leadId/action`
- **Auth:** Required (JWT, user must have access to the lead)
- **Request Body:**
  ```json
  {
    "followUpAt": "2025-12-25T10:30:00.000Z", // ISO 8601 string in UTC
    "actionType": "call", // e.g., call, whatsapp, meeting, email
    "notes": "Discuss final pricing."
  }
  ```
- **Controller Logic (`scheduleAction`):**
  1.  Validate that `:leadId` and the request body are valid.
  2.  Find the `Lead` by its ID. Ensure the authenticated user has permission.
  3.  Update the lead record: `prisma.lead.update({ where: { id: leadId }, data: { followUpAt } })`.
  4.  Create a corresponding activity log with a structured `details` string.
      ```typescript
      const details = `${actionType}::${notes}`;
      prisma.activity.create({ data: { leadId, userId, type: 'FOLLOWUP_SCHEDULED', details } });
      ```
  5.  **Schedule Reminder Job:** Add a job to the BullMQ queue.
      ```typescript
      import { actionQueue } from '../queues/actionQueue';
      
      const delay = new Date(followUpAt).getTime() - Date.now();
      if (delay > 0) {
          await actionQueue.add('sendActionReminder', 
              { leadId, userId, actionType, notes }, 
              { delay, jobId: `action-${leadId}` } // Use a predictable jobId to prevent duplicates
          );
      }
      ```
- **Response (200 OK):** Return the updated lead object.

### 2.2. Clear a Scheduled Action

This endpoint removes the action date from a lead. When called, it should also:
1.  Create an `Activity` of type `FOLLOWUP_CLEARED`.
2.  Remove any scheduled reminder job from the queue.

- **Endpoint:** `DELETE /api/leads/:leadId/action`
- **Auth:** Required
- **Controller Logic (`clearAction`):**
  1.  Validate `:leadId`.
  2.  Find the `Lead` and check permissions.
  3.  Update the lead record: `prisma.lead.update({ where: { id: leadId }, data: { followUpAt: null } })`.
  4.  Create a `FOLLOWUP_CLEARED` activity log.
  5.  **Remove Reminder Job:** Remove the corresponding job from the queue.
      ```typescript
      import { actionQueue } from '../queues/actionQueue';
      
      const job = await actionQueue.getJob(`action-${leadId}`);
      if (job) {
          await job.remove();
      }
      ```
- **Response (200 OK):** Return the updated lead object with `followUpAt: null`.

## 3. Reminder Job Queue (BullMQ)

A queue is needed to handle sending reminders at the scheduled time.

### 3.1. Queue Definition

**File:** `src/queues/actionQueue.ts`
```typescript
import { Queue } from 'bullmq';

export const actionQueue = new Queue('actions', {
    connection: {
        host: process.env.REDIS_HOST,
        port: process.env.REDIS_PORT,
    },
});
```

### 3.2. Worker Process

**File:** `src/workers/actionWorker.ts`
```typescript
import { Worker } from 'bullmq';
import { sendPushNotification, sendEmail } from '../services/notificationService';

const worker = new Worker('actions', async job => {
    const { leadId, userId, actionType, notes } = job.data;
    
    console.log(`Processing '${actionType}' reminder for lead ${leadId}`);
    
    // 1. Fetch lead and user details from DB
    // const lead = await prisma.lead.findUnique({ where: { id: leadId } });
    // const user = await prisma.user.findUnique({ where: { id: userId } });

    // 2. Send notifications
    // const title = `Reminder: ${actionType} with ${lead.name}`;
    // const body = notes || 'You have a scheduled action.';
    // if (user.fcmToken) await sendPushNotification(user.fcmToken, title, body);
    // if (user.email) await sendEmail(user.email, title, body);

}, {
    connection: {
        host: process.env.REDIS_HOST,
        port: process.env.REDIS_PORT,
    },
});

console.log('Action worker started...');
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