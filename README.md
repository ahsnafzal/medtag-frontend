# MedTag frontend

MedTag is a healthcare web application for securely managing medical records and connecting patients with healthcare providers. Patients can discover doctors, request appointments, pay for approved consultations, join video visits, and keep their medical information in one place. Doctors can manage requests, patients, consultations, prescriptions, notifications, and payouts.

This repository contains the React frontend. It communicates with the MedTag backend API for authentication, profiles, medical files, appointments, payments, and dashboard data.

## Features

- Patient and doctor registration, login, email verification, and password recovery
- Patient medical-record uploads and profile management
- Doctor discovery, public profiles, availability, and appointment booking
- Appointment approval, rescheduling, cancellation, payment, and prescription workflows
- Video consultations powered by Jitsi
- Stripe payment and doctor payout integration
- Admin dashboard for users, appointments, and payment decisions
- Responsive public pages for the landing page, FAQ, contact, privacy, and terms

## Tech stack

- React 18 with Create React App and React Router
- Tailwind CSS and Material UI
- Axios for API requests
- Stripe Elements and Jitsi React SDK
- Formik and Yup for form handling and validation

## Prerequisites

- Node.js 18 or newer
- npm 9 or newer
- A running MedTag backend API

## Getting started

```bash
git clone https://github.com/ahsnafzal/medtag-frontend.git
cd medtag-frontend
npm install
```

Create a `.env` file in the project root:

```env
REACT_APP_BASE_URL=http://127.0.0.1:8000
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key
REACT_APP_WALLET_SANDBOX=true
REACT_APP_WALLET_SANDBOX_OTP=4242
```

For Vercel, add the same `REACT_APP_*` variables in the project settings for
the Production environment. Set `REACT_APP_BASE_URL` to the deployed backend
origin, without a trailing `/api`, and set the Stripe publishable key to the
key for the intended Stripe environment. These values are embedded in the
browser bundle at build time, so never put private backend or Stripe secret
keys in them.

`REACT_APP_BASE_URL` should point to the backend origin, without a trailing `/api`. The wallet variables are only needed when testing the sandbox wallet flow. Never commit secret keys or production credentials; Create React App exposes `REACT_APP_*` values in the browser bundle.

Start the development server:

```bash
npm start
```

Open [http://localhost:3000](http://localhost:3000). The backend must be running and configured to accept requests from the frontend origin.

## Available scripts

| Command | Description |
| --- | --- |
| `npm start` | Start the development server with hot reload. |
| `npm test` | Run the test suite in watch mode. |
| `npm run build` | Create an optimized production build in `build/`. |
| `npm run eject` | Eject from Create React App. This is irreversible and normally unnecessary. |

## Main routes

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Public | MedTag landing page |
| `/login`, `/sign-up` | Public | Authentication |
| `/home` | Authenticated | Patient workspace |
| `/doctor/dashboard` | Doctor | Doctor workspace and consultations |
| `/admin-dashboard` | Admin | Administration and payment review |
| `/doctor/:id` | Authenticated | Doctor profile and booking |
| `/book-appointment/:id` | Authenticated | Appointment booking |

## Production build

Set production API and public Stripe configuration in the deployment environment, then build:

```bash
npm run build
```

Vercel uses the included `vercel.json` to build the `build/` directory and
rewrite client-side routes to `index.html`. Configure the backend CORS policy,
allowed hosts, cookie settings, and authentication settings for the deployed
frontend origin.

## Project structure

```text
src/
	components/   Shared forms, modals, navigation, and UI components
	context/      Global application state and reducer
	pages/        Public, authentication, patient, doctor, and admin screens
	routing/      Route definitions and protected-route handling
	services/     API-backed React hooks
	storage/      Browser token storage helpers
```

## Related project

The frontend expects a compatible MedTag backend API. Configure its URL with `REACT_APP_BASE_URL` before running the app.
# Getting Started with Create React App

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
