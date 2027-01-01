# Signup Form
 
An Angular sign-up form for email updates, built with accessibility in mind.
 
## Features
 
- Reactive form: first name, last name, email and marketing consent (all required)
- Inline error messages linked to their fields
- Focus moves to the first invalid field on submit
- Submission status announced to screen readers
- 10-second request timeout
 
## Requirements
 
- Node.js and npm (a version supported by your Angular release)
 
## Run the app

Install dependencies:

```bash
npm install
```

Start the app and mock API together:

```bash
npm start
```

Open http://localhost:4200.

The form posts to `/api/signups`. The Angular dev server forwards this to a local mock API on port 3000, which returns a 200 response.

## Run the tests

```bash
npm test
```
 
## Accessibility checks
 
- Designed for keyboard and screen reader use, and to reflow without sideways scrolling at 320px.
 
 