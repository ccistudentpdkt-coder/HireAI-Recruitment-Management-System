# HireAI Frontend – Fixed API Integration Edition

Standalone frontend for the supplied AI Recruitment Management Spring Boot project.

## Requirements
- VS Code
- VS Code Live Server extension
- Java/Spring Boot backend running at `http://localhost:8080`
- MySQL configured and running for the backend
- Internet connection for Bootstrap / icon / font CDNs

## Run
1. Extract this ZIP.
2. Open the `HireAI-Frontend` folder in VS Code.
3. Start the Spring Boot backend first. Confirm `http://localhost:8080/api/dashboard/overview` returns JSON.
4. Install the VS Code **Live Server** extension.
5. Right-click `index.html` and select **Open with Live Server**.
6. Open the app at the Live Server URL (usually `http://127.0.0.1:5500/index.html`).

## Important API fixes made
- Jobs now use `/api/jobs/all`, `/create`, `/update/{id}`, and `/delete/{id}`.
- Candidate deletion uses `/api/candidate/delete/{id}`.
- Recruiter update/delete use `/api/recruiter/update/{id}` and `/delete/{id}`.
- Applications use `/all`, `/apply`, `/status/{id}?status=...`, and `/delete/{id}`.
- Interviews use `/all`, `/schedule`, `/update/{id}`, and `/delete/{id}`. The form now sends the backend DTO fields `applicationId`, `recruiterId`, `interviewDateTime`, `interviewType`, `meetingLink`, `location`, and `notes`.
- Notifications use `/all`, `/send`, `/read/{id}`, and `/delete/{id}`, with the backend DTO field names.
- Resume upload/delete use `/upload` and `/delete/{id}`. PDF only is selected because the backend download response is PDF.
- Added the missing `js/ai-screening.js` and connected it to `/api/ai/screen` and `/api/ai/results`.
- Settings profile/preferences are stored locally because the supplied backend has no `/api/users/...` endpoints.

## Backend endpoints present in supplied project
`/api/dashboard/overview`
`/api/candidate/...`
`/api/recruiter/...`
`/api/jobs/...`
`/api/resume/...`
`/api/ai/...`
`/api/applications/...`
`/api/interviews/...`
`/api/notifications/...`

## Known backend limitations (not frontend defects)
- The supplied Spring Boot project does not contain an authentication/login controller at `/api/auth/login`. The login page now shows a clear message instead of making a guaranteed failing request. Registration endpoints for candidates and recruiters do exist.
- The supplied backend has no profile update or password-change API. Profile/preferences on Settings are saved in the current browser only; password change reports that backend support is missing.
- Notification editing is not supported by the supplied controller; sending, marking read, and deleting are supported.
- The AI screen displays fields returned by the backend. If the service returns different property names, adjust the display mapping in `js/ai-screening.js`.

## If the page shows API unavailable
- Ensure the backend is running on port 8080.
- Visit `http://localhost:8080/api/dashboard/overview` directly.
- Open browser Developer Tools with F12 → Console and Network.
- Check that MySQL is running and the backend started without exceptions.
- If your backend port differs, update each `http://localhost:8080` base URL in the JavaScript files.

This ZIP contains frontend files only. It does not replace the Spring Boot backend or database.

## Login API update
The matching backend package now includes `POST /api/auth/login`. Refresh Maven in Eclipse and restart Spring Boot after importing the backend update. Register a candidate/recruiter first, then use the same credentials on login. Admin accounts must be created through `/api/admin/register`.
