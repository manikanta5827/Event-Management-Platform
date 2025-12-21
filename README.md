# Event Management Platform

## About the Project
*   This is a platform built for managing events.
*   The system has two main types of users: Organizers and Attendees.
*   Organizers have the ability to create new events.
*   Events are stored securely in a DynamoDB table.
*   Organizers can upload study materials or files for their events.
*   These files are stored in an Amazon S3 bucket.
*   Attendees can view these events and register for them.
*   The system handles communication using EventBridge and Simple Email Service (SES).
*   When an attendee registers, the organizer gets a confirmation email.
*   The organizer can choose to accept or reject the registration.
*   The attendee receives an email update based on the organizer's decision.
*   The project is built using TypeScript.
*   The project uses esbuild for bundling the code.
*   The infrastructure is defined using AWS SAM (Serverless Application Model).

## Service Explanations
*   **events-lambda**
    *   This service handles the core event operations.
    *   It allows users to create new event records.
    *   It allows users to read event details.
    *   It allows users to update existing events.
    *   It allows users to delete events.
    *   It connects directly to the DynamoDB table.

*   **materials-lambda**
    *   This service manages the files and materials for events.
    *   It generates special upload links called pre-signed URLs.
    *   It uses POST pre-signed URLs specifically to restrict the size of files.
    *   This prevents users from uploading files that are too large.

*   **registration-lambda**
    *   This service handles the logic for user registrations.
    *   It links a user to a specific event.
    *   It manages the list of people attending an event.

*   **auth-token-issuer**
    *   This service is responsible for user identity.
    *   It handles the sign-up process for new users.
    *   It handles the login process for existing users.
    *   It issues a secure token upon successful login.
    *   It uses a dedicated Auth Table in DynamoDB to store credentials.

*   **auth-token-verifier**
    *   This is a security service.
    *   It acts as a guard for the API Gateway.
    *   It checks every request to ensure the user has a valid token.
    *   If the token is valid, the request is allowed through.

*   **s3-lambda-invoker**
    *   This service is an automated trigger.
    *   It starts running automatically when a file is uploaded to S3.
    *   It calculates the size of the uploaded file.
    *   It saves this file size information into the DynamoDB table.

*   **event-bridge-invoke-lambda**
    *   This service is the central handler for asynchronous tasks.
    *   It listens for specific messages on the Event Bus.
    *   It triggers actions like sending emails based on the rules defined.

## Event Rules and Automation
The system uses EventBridge with 5 specific rules and 1 scheduled job:

1.  **Registration Created**
    *   This runs when a user submits a registration.
    *   It sends an email to the organizer to let them know.

2.  **Registration Approved**
    *   This runs when an organizer accepts a request.
    *   It sends a confirmation email to the attendee.

3.  **Registration Rejected**
    *   This runs when an organizer denies a request.
    *   It sends a rejection email to the attendee.

4.  **Event Cancelled**
    *   This runs if an organizer cancels an event.
    *   It notifies all registered attendees that the event is off.

5.  **Server Broke**
    *   This is a rule for handling critical system errors.

6.  **Cron Job**
    *   This is a scheduled task.
    *   It runs automatically every day at 9:00 AM.
    *   It looks for events happening soon.
    *   It sends reminder emails to the attendees.

## Setup and Deployment
*   **Install Dependencies**
    *   Run this command to install the required node modules:
    *   `npm install`

*   **Build the Application**
    *   Run this command to compile the TypeScript code and prepare resources:
    *   `sam build`

*   **Deploy to AWS**
    *   Run this command to deploy the stack to your AWS account:
    *   `sam deploy --guided`