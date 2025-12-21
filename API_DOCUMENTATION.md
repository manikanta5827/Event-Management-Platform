# API Documentation

This document provides a detailed reference for the RESTful APIs available in the Event Management Platform.

## Authentication
Most endpoints require a Bearer Token for authentication.
1.  **Obtain Token:** Use the `GET /user/login` endpoint to receive a JWT `authToken`.
2.  **Use Token:** Add the header `Authorization: Bearer <your_token>` to your requests.

---

## 1. Authentication & Users

### Create User
Registers a new user (Organiser or Attendee).
*   **Endpoint:** `POST /user/create`
*   **Auth Required:** No
*   **Request Body:**
    ```json
    {
      "userType": "ORGANISER", // "ORGANISER" or "ATTENDEE"
      "userName": "John Doe",
      "email": "john@example.com"
    }
    ```
*   **Response (201):**
    ```json
    {
      "status": "success",
      "message": "user created successfully"
    }
    ```

### Login User
Logs in an existing user and retrieves an auth token.
*   **Endpoint:** `GET /user/login`
*   **Auth Required:** No
*   **Query Parameters:**
    *   `email`: The email address of the user.
*   **Response (200):**
    ```json
    {
      "status": "success",
      "message": "Auth token created Successfully",
      "userId": "b6a3...",
      "authToken": "eyJhbGciOiJIUzI1..."
    }
    ```

---

## 2. Events

### Create Event
Creates a new event (Organisers only).
*   **Endpoint:** `POST /events`
*   **Auth Required:** Yes (Organiser)
*   **Request Body:**
    ```json
    {
      "eventName": "Tech Conf 2025",
      "placeOfVenue": "New York Convention Center",
      "timeOfVenue": "2025-12-25T09:00:00.000Z"
    }
    ```
*   **Response (201):**
    ```json
    {
      "status": "success",
      "message": "Event created successfully",
      "eventId": "event-uuid..."
    }
    ```

### Get Event Details
Retrieves details of a specific event.
*   **Endpoint:** `GET /events/{eventId}`
*   **Auth Required:** No
*   **Path Parameters:**
    *   `eventId`: The ID of the event.
*   **Response (200):**
    ```json
    {
      "status": "success",
      "message": "Event retrived successfully",
      "event": {
        "eventId": "event-uuid...",
        "eventName": "Tech Conf 2025",
        "organiserId": "org-uuid...",
        "organiserName": "Organiser Name",
        "placeOfVenue": "New York Convention Center",
        "timeOfVenue": "2025-12-25T09:00:00.000Z",
        "eventStatus": "PUBLISHED",
        ...
      }
    }
    ```

### Update Event
Updates an existing event.
*   **Endpoint:** `PUT /events/{eventId}`
*   **Auth Required:** Yes (Organiser of the event)
*   **Path Parameters:**
    *   `eventId`: The ID of the event.
*   **Request Body:** (All fields are optional)
    ```json
    {
      "eventName": "Updated Name",
      "placeOfVenue": "New Venue",
      "timeOfVenue": "2026-01-01T10:00:00.000Z",
      "eventStatus": "CANCELLED" // or "PUBLISHED"
    }
    ```
*   **Response (200):**
    ```json
    {
      "status": "success",
      "message": "Event updated successfully"
    }
    ```

### Delete Event
Deletes an event and its associated materials.
*   **Endpoint:** `DELETE /events/{eventId}`
*   **Auth Required:** Yes (Organiser of the event)
*   **Path Parameters:**
    *   `eventId`: The ID of the event.
*   **Response (200):**
    ```json
    {
      "status": "success",
      "message": "Event deleted successfully"
    }
    ```

### List Events by Organizer
*   **Endpoint:** `GET /organizers/{orgId}/events`
*   **Auth Required:** No
*   **Path Parameters:**
    *   `orgId`: The ID of the organizer.
*   **Response (200):**
    ```json
    {
      "status": "success",
      "message": "All events of organisation are retrived",
      "events": [
        {
          "eventId": "...",
          "eventName": "...",
          ...
        }
      ]
    }
    ```

### List All Events by Status
*   **Endpoint:** `GET /events`
*   **Auth Required:** No
*   **Query Parameters:**
    *   `status`: The status to filter by (e.g., `PUBLISHED`, `CANCELLED`, `EXPIRED`).
*   **Response (200):**
    ```json
    {
      "status": "success",
      "message": "All events are retrived for status PUBLISHED",
      "events": [ ... ]
    }
    ```

---

## 3. Registrations

### Register for Event
Registers the authenticated user (Attendee) for an event.
*   **Endpoint:** `POST /events/{eventId}/register`
*   **Auth Required:** Yes (Attendee)
*   **Path Parameters:**
    *   `eventId`: The ID of the event.
*   **Response (201):**
    ```json
    {
      "status": "success",
      "message": "registration for the event is successful"
    }
    ```

### List Event Attendees
Lists all users registered for a specific event.
*   **Endpoint:** `GET /events/{eventId}/attendees`
*   **Auth Required:** No
*   **Path Parameters:**
    *   `eventId`: The ID of the event.
*   **Response (200):**
    ```json
    {
      "status": "success",
      "message": "All the attendees are listed successfully",
      "events": [ 
        {
          "attendeeId": "user-uuid...",
          "attendeeName": "John Doe",
          "approvalStatus": "PENDING",
          ...
        }
      ]
    }
    ```

### List User Registrations
Lists all events a user has registered for.
*   **Endpoint:** `GET /users/{userId}/registrations`
*   **Auth Required:** No
*   **Path Parameters:**
    *   `userId`: The ID of the user.
*   **Response (200):**
    ```json
    {
      "status": "success",
      "message": "All user registrations are fetched successfully",
      "registrations": [ ... ]
    }
    ```

### Update Registration Status
Approves or Rejects a registration.
*   **Endpoint:** `PUT /registrations/{eventId}/{userId}`
*   **Auth Required:** Yes (Organiser)
*   **Path Parameters:**
    *   `eventId`: The Event ID.
    *   `userId`: The User (Attendee) ID.
*   **Query Parameters:**
    *   `approvalStatus`: `ACCEPTED` or `REJECTED`
*   **Response (200):**
    ```json
    {
      "status": "success",
      "message": "Event registration status is updated successfully"
    }
    ```

---

## 4. Materials

### Upload Material (Pre-signed URL)
Generates a pre-signed URL to upload a file.
*   **Endpoint:** `POST /events/{eventId}/materials`
*   **Auth Required:** Yes (Organiser)
*   **Path Parameters:**
    *   `eventId`: The Event ID.
*   **Query Parameters:**
    *   `fileName`: The name of the file to upload.
*   **Response (200):**
    ```json
    {
      "status": "success",
      "message": "pre signed url generated",
      "res": {
        "url": "https://s3.amazonaws.com/...",
        "fields": { ... } // Form fields for POST upload
      }
    }
    ```

### List Event Materials
*   **Endpoint:** `GET /events/{eventId}/materials`
*   **Auth Required:** No
*   **Path Parameters:**
    *   `eventId`: The Event ID.
*   **Response (200):**
    ```json
    {
      "status": "success",
      "message": "All materials listed successfully",
      "materials": [
        {
          "materialId": "...",
          "fileKey": "...",
          "uploadedBy": "...",
          ...
        }
      ]
    }
    ```

### Download Material
Generates a pre-signed URL to download a file.
*   **Endpoint:** `GET /materials/{eventId}/{materialId}/download`
*   **Auth Required:** No
*   **Path Parameters:**
    *   `eventId`: The Event ID.
    *   `materialId`: The Material ID.
*   **Response (200):**
    ```json
    {
      "status": "success",
      "message": "Pre signed Url is generated to download the material",
      "downloadUrl": "https://s3.amazonaws.com/..."
    }
    ```

### Delete Material
*   **Endpoint:** `DELETE /materials/{eventId}/{materialId}`
*   **Auth Required:** Yes (Organiser)
*   **Path Parameters:**
    *   `eventId`: The Event ID.
    *   `materialId`: The Material ID.
*   **Response (200):**
    ```json
    {
      "status": "success",
      "message": "Material deleted successfully"
    }
    ```

---

## 5. EventBridge Rules & Asynchronous Actions

The platform uses EventBridge to handle decoupled logic and notifications.

### 1. Event Cancelled
*   **Trigger:** An organizer updates an event status to `CANCELLED`.
*   **Source:** `event-management.events`
*   **Detail Type:** `EventCancelled`
*   **Action:**
    *   Fetches the list of all attendees for the event.
    *   Sends an email to **every registered attendee** notifying them that the event has been cancelled.

### 2. Registration Approval Status
*   **Trigger:** An organizer approves or rejects a registration request.
*   **Source:** `event-management.registrations`
*   **Detail Type:** `RegistrationApproved` or `RegistrationRejected`
*   **Action:**
    *   Sends an email to the **attendee** informing them of the organizer's decision (Accepted/Rejected).

### 3. Registration Created
*   **Trigger:** A user successfully registers for an event.
*   **Source:** `event-management.registrations`
*   **Detail Type:** `RegistrationCreated`
*   **Action:**
    *   Sends an email to the **organizer** asking for approval.
    *   Sends a confirmation email to the **attendee** stating their request has been received.

### 4. Server Broke
*   **Trigger:** A critical error occurs in the system (e.g., unexpected exception).
*   **Source:** `event-management.all`
*   **Detail Type:** `ServerBroke`
*   **Action:**
    *   Sends an alert email to the **System Admin (Master Email)** with details of the error.

### 5. Daily Cron Job (9 AM)
*   **Trigger:** Schedule expression `cron(0 9 * * ? *)` (Every day at 9:00 AM UTC).
*   **Source:** `cronjob`
*   **Detail Type:** `every-day-9am`
*   **Action:**
    *   Scans for all events happening **tomorrow**.
    *   Fetches attendees for those events.
    *   Sends a **reminder email** to each attendee about their upcoming event.

---

## Error Codes

| Status Code | Meaning |
| :--- | :--- |
| **200** | Success |
| **201** | Created |
| **400** | Bad Request (Validation Error) |
| **401** | Unauthorized (Invalid or Missing Token) |
| **403** | Forbidden (User does not have permission) |
| **404** | Not Found (Resource does not exist) |
| **409** | Conflict (e.g., Event already exists) |
| **500** | Internal Server Error |
