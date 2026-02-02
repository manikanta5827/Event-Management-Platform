# DynamoDB Schema Document

This document outlines the schema design, entities, and access patterns for the DynamoDB tables used in the Event Management Platform.

## 1. Tables Overview

| Table Name | Description | Partition Key (PK) | Sort Key (SK) | Billing Mode |
| :--- | :--- | :--- | :--- | :--- |
| **EventManagementSingleTable** | Stores events, registrations, and materials. | `PK` (String) | `SK` (String) | PAY_PER_REQUEST |
| **AuthTable** | Stores user authentication details. | `PK` (String) | - | PAY_PER_REQUEST |

---

## 2. EventManagementSingleTable Design

### Global Secondary Indexes (GSIs)

| Index Name | Partition Key (PK) | Sort Key (SK) | Projection | Use Case |
| :--- | :--- | :--- | :--- | :--- |
| **GSI1_Table** | `GSI1PK` | `GSI1SK` | ALL | Query events by organizer (SK=EventName), query registrations by attendee. |
| **GSI2_Table** | `entityType` | `timeOfVenue` | ALL | Query upcoming events for cron jobs (scan-like access on entity type). |
| **GSI3_Table** | `eventStatus` | `timeOfVenue` | ALL | Query events based on status (e.g., PUBLISHED). |

### Entity Schemas & Items

#### A. Event Entity
Represents an event created by an organizer.

*   **PK:** `EVENTID#<eventId>`
*   **SK:** `ORGANISERID#<organiserId>`
*   **GSI1PK:** `ORGANISERID#<organiserId>`
*   **GSI1SK:** `<eventName>`
*   **Attributes:**
    *   `entityType`: "EVENT"
    *   `eventStatus`: "PUBLISHED" | "CANCELLED"
    *   `organiserId`: String
    *   `organiserName`: String
    *   `organiserEmail`: String
    *   `eventName`: String
    *   `placeOfVenue`: String
    *   `timeOfVenue`: ISO Date String
    *   `createdAt`: ISO Date String
    *   `updatedAt`: ISO Date String

**Example Item:**
```json
{
  "PK": "EVENTID#1234-uuid",
  "SK": "ORGANISERID#org-5678",
  "GSI1PK": "ORGANISERID#org-5678",
  "GSI1SK": "Tech Conference 2025",
  "entityType": "EVENT",
  "eventStatus": "PUBLISHED",
  "eventName": "Tech Conference 2025",
  "placeOfVenue": "New York Convention Center",
  "timeOfVenue": "2025-12-25T09:00:00.000Z",
  "organiserEmail": "org@example.com"
}
```

#### B. Registration Entity
Represents a user registering for an event.

*   **PK:** `EVENTID#<eventId>`
*   **SK:** `ATTENDEEID#<attendeeId>`
*   **GSI1PK:** `ATTENDEEID#<attendeeId>`
*   **GSI1SK:** `PENDING` (Note: In code this is set to 'PENDING' string literal initially)
*   **Attributes:**
    *   `entityType`: "REGISTRATION"
    *   `attendeeName`: String
    *   `attendeeId`: String
    *   `attendeeEmail`: String
    *   `organiserName`: String
    *   `approvalStatus`: "PENDING" | "APPROVED" | "REJECTED"
    *   `createdAt`: ISO Date String

**Example Item:**
```json
{
  "PK": "EVENTID#1234-uuid",
  "SK": "ATTENDEEID#user-9999",
  "GSI1PK": "ATTENDEEID#user-9999",
  "GSI1SK": "PENDING",
  "entityType": "REGISTRATION",
  "attendeeName": "John Doe",
  "approvalStatus": "PENDING",
  "attendeeEmail": "john@example.com"
}
```

#### C. Material Entity
Represents a file uploaded for an event.

*   **PK:** `EVENTID#<eventId>`
*   **SK:** `MATERIALID#<materialId>`
*   **Attributes:**
    *   `entityType`: "MATERIAL"
    *   `objectPath`: String (S3 Path)
    *   `fileKey`: String
    *   `uploadedBy`: String
    *   `fileSize`: Number (Updated asynchronously)
    *   `sourceIP`: String (Updated asynchronously)

**Example Item:**
```json
{
  "PK": "EVENTID#1234-uuid",
  "SK": "MATERIALID#mat-1111",
  "entityType": "MATERIAL",
  "objectPath": "s3://bucket/events/...",
  "fileSize": 10240,
  "uploadedBy": "org-5678"
}
```

### Access Pattern Mapping

| Access Pattern | Method | Key Condition / Parameters |
| :--- | :--- | :--- |
| **Create Event** | `PutItem` | PK=`EVENTID#<id>`, SK=`ORGANISERID#<orgId>` |
| **Get Event Details** | `GetItem` | PK=`EVENTID#<id>`, SK=`ORGANISERID#<orgId>` |
| **Update Event** | `UpdateItem` | PK=`EVENTID#<id>`, SK=`ORGANISERID#<orgId>` |
| **Delete Event (Cascading)** | `Query` + `BatchWrite` | 1. Query PK=`EVENTID#<id>` (finds Event, Materials, Registrations).<br>2. Delete S3 Objects.<br>3. BatchWrite DeleteRequests for all items. |
| **List Events by Organizer** | `Query` (GSI1) | GSI1PK=`ORGANISERID#<orgId>` |
| **Find Event by Name (Org)** | `Query` (GSI1) | GSI1PK=`ORGANISERID#<orgId>`, GSI1SK=`<eventName>` |
| **List Events by Status** | `Query` (GSI3) | eventStatus=`<status>` (Partition Key of GSI3) |
| **List Upcoming Events** | `Query` (GSI2) | entityType=`EVENT`, timeOfVenue BETWEEN `today` AND `tomorrow` |
| **Register User to Event** | `PutItem` | PK=`EVENTID#<id>`, SK=`ATTENDEEID#<userId>` |
| **List All Attendees of Event** | `Query` | PK=`EVENTID#<id>`, SK begins_with `ATTENDEEID#` |
| **List User Registrations** | `Query` (GSI1) | GSI1PK=`ATTENDEEID#<userId>` |
| **Get Specific Registration** | `GetItem` | PK=`EVENTID#<id>`, SK=`ATTENDEEID#<userId>` |
| **Update Reg. Status** | `UpdateItem` | PK=`EVENTID#<id>`, SK=`ATTENDEEID#<userId>` |
| **Add Material Metadata** | `PutItem` | PK=`EVENTID#<id>`, SK=`MATERIALID#<matId>` |
| **List Event Materials** | `Query` | PK=`EVENTID#<id>`, SK begins_with `MATERIALID#` |
| **Get Material Metadata** | `GetItem` | PK=`EVENTID#<id>`, SK=`MATERIALID#<matId>` |
| **Update Material Metadata** | `UpdateItem` | PK=`EVENTID#<id>`, SK=`MATERIALID#<matId>` (Sets `fileSize`, `sourceIP`) |
| **Delete Material** | `DeleteItem` | PK=`EVENTID#<id>`, SK=`MATERIALID#<matId>` |

---

## 3. AuthTable Design

### Global Secondary Indexes (GSIs)

| Index Name | Partition Key (PK) | Sort Key (SK) | Use Case |
| :--- | :--- | :--- | :--- |
| **Auth_GSI1_Table** | `GSI1PK` | - | Look up users by email address. |

### Entity Schemas & Items

#### A. User Entity
Represents a registered user (Organiser or Attendee).

*   **PK:** `USERID#<userId>`
*   **GSI1PK:** `<email>`
*   **Attributes:**
    *   `userId`: String
    *   `userType`: "ORGANISER" | "ATTENDEE"
    *   `userName`: String
    *   `email`: String
    *   `createdAt`: ISO Date String

**Example Item:**
```json
{
  "PK": "USERID#user-9999",
  "GSI1PK": "john@example.com",
  "userName": "John Doe",
  "userType": "ATTENDEE",
  "email": "john@example.com"
}
```

### Access Pattern Mapping

| Access Pattern | Method | Key Condition / Parameters |
| :--- | :--- | :--- |
| **Create User** | `PutItem` | PK=`USERID#<userId>` |
| **Get User by Email** | `Query` (GSI1) | GSI1PK=`<email>` |