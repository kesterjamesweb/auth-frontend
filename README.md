# AuthFrontend

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.3.0.

## Development server

To start a local development server,

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash

ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.



Authentication Frontend
An Angular-based authentication frontend that connects to the Node.js/Express backend. The application provides account registration, login, email verification, password recovery, and a protected dashboard.
Project Description
This project is the frontend part of an authentication system. It communicates with the backend API to register users, authenticate login credentials, verify email addresses, and reset passwords. After a successful login, the application stores the returned JWT and user information, updates the authentication state, and allows the user to access the protected dashboard.

The frontend was built with standalone Angular components and uses Angular Signals for authentication state management.
Features
- User registration – creates an account using a name, email, and password, with form validation and password confirmation.
- User login – checks the user's email and password through the backend API.
- Email verification – verifies an account using the token in the verification link.
- Forgot password – requests a password-reset link using the user's email address.
- Reset password – allows a user to set a new password using a reset token.
- Protected dashboard – displays the logged-in user's name, email, and account creation date.
- Logout – clears the saved authentication information and returns the user to the login page.
- JWT authentication – attaches the token to HTTP requests through an authentication interceptor.
- HTTP error handling – handles unauthorized responses and redirects the user to the login page.
- Route guards – protects the dashboard and prevents logged-in users from opening guest-only authentication pages.
- Lazy-loaded pages – loads feature components when their routes are visited.
- Reactive form validation – checks required fields, valid email addresses, and password requirements.
- Loading and error messages – provides feedback while requests are processing or when an error occurs.
Technologies Used
- Angular 22
- TypeScript
- HTML and CSS
- Angular Router
- Angular Reactive Forms
- Angular Signals and computed Signals
- Angular HttpClient and functional HTTP interceptors
- RxJS
- Node.js/Express backend API
- JSON Web Tokens (JWT)
Project Structure
src/
├── app/
│   ├── core/
│   │   ├── guards/
│   │   │   ├── auth.guard.ts
│   │   │   └── guest.guard.ts
│   │   ├── interceptors/
│   │   │   ├── auth.interceptor.ts
│   │   │   └── error.interceptor.ts
│   │   └── services/
│   │       └── auth.service.ts
│   ├── features/
│   │   ├── auth/
│   │   │   ├── forgot-password/
│   │   │   ├── login/
│   │   │   ├── register/
│   │   │   ├── reset-password/
│   │   │   └── verify-email/
│   │   └── dashboard/
│   ├── app.config.ts
│   ├── app.routes.ts
│   └── app.ts
└── environments/
    ├── environment.ts
    └── environment.prod.ts
Setup Instructions
Requirements
- Node.js and npm
- Angular CLI
- The backend project running locally
1. Open the frontend folder
cd auth-frontend
2. Install dependencies
npm install
3. Configure the backend API URL
Open src/environments/environment.ts and check the API URL:
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api',
  frontendUrl: 'http://localhost:4200',
};
Make sure this URL matches the address and port used by your backend.
4. Start the backend
In a separate terminal, open the backend project and run its development command:
npm run dev
The frontend expects the backend API to be available at http://localhost:3000/api with the local configuration shown above.
5. Start the Angular frontend
In another terminal, inside the auth-frontend folder, run:
npm start
You can also use:
ng serve
6. Open the application
Visit:
http://localhost:4200
The application redirects to the dashboard route. To create an account, open:
http://localhost:4200/auth/register
To open the login page directly:
http://localhost:4200/auth/login
Application Screenshots
Add screenshots of the actual running application to the screenshots/ folder. The PDF activity guide contains tutorial/code screenshots, not screenshots of the running pages, so the image links below are placeholders until application screenshots are added.
Page	Screenshot
Login	screenshots/login.png
Register	screenshots/register.png
Verify Email	screenshots/verify-email.png
Forgot Password	screenshots/forgot-password.png
Reset Password	screenshots/reset-password.png
Dashboard	screenshots/dashboard.png


When the images are ready, create a folder named screenshots in the project root and save each screenshot using the exact filename shown above. You can then replace this table with image previews, for example:
![Login Page](screenshots/login.png)
Reflection Questions and Answers
1. What are the three main modern Angular features you used? How do they improve the developer experience?
The three main features I used are standalone components, Angular Signals, and the built-in control flow syntax.
- Standalone components allow components to manage their own imports without needing to be declared in an NgModule. This makes the project easier to organize and maintain.
- Angular Signals help manage reactive data such as the current user, token, loading state, and error messages. When the state changes, the related parts of the interface update automatically.
- Built-in control flow such as @if, @else, and @switch makes it easier to show or hide content depending on the application's state. I used it for validation messages, loading states, and success or error messages.
These features make the code cleaner, easier to understand, and easier to maintain.
2. How do Signals differ from RxJS Observables? When would you use each?
Signals are mainly used to manage and read the current state of the application. They provide the latest value directly, and Angular updates the parts of the interface that depend on that value.

RxJS Observables are useful for handling asynchronous operations and streams of values over time. In this project, I used Observables for HTTP requests such as login, registration, and password reset.

I use Signals for values like the current user, authentication status, loading state, and error messages. I use Observables for API requests and asynchronous operations.
3. Why are HTTP interceptors important for authentication and error handling?
HTTP interceptors allow the application to process requests and responses in one central place. The authentication interceptor automatically adds the JWT token to the Authorization header when a token is available. This avoids repeating the same code in every API request.

The error interceptor handles HTTP errors globally. In this project, an unauthorized response (401) causes the user to be logged out and redirected to the login page. This makes authentication handling more consistent.
4. How do route guards improve security and user experience?
Route guards control whether a user can navigate to a route. The authentication guard checks whether the user is logged in before allowing access to the dashboard. If the user is not logged in, the guard redirects them to the login page.

The guest guard prevents an already logged-in user from opening guest pages such as login and registration, and redirects them to the dashboard.

These guards improve the user experience by guiding users to the correct pages. However, route guards are only frontend navigation controls. The backend must still verify the JWT and authorize protected API requests because frontend guards alone cannot secure backend data.
5. What is lazy loading, and how does it improve application performance?
Lazy loading means loading a component or feature only when the user visits its route instead of loading every page immediately. I used loadComponent() in the routes for the login, registration, verification, password recovery, password reset, and dashboard pages.

This can reduce the amount of code that needs to load at the beginning and can help the application start faster, especially as the project grows.
6. Why is the AuthService considered the single source of truth for authentication state?
The AuthService manages the main authentication information, including the current user, JWT token, login status, loading state, and error messages. Other components read these values from the service instead of maintaining separate copies of authentication data.

This keeps authentication information consistent across the application. For example, the dashboard reads the current user from the AuthService, while the guards and interceptor also use the same service to check login status and retrieve the token.
7. What challenges did you encounter when connecting Angular to the Node.js backend, and how did you solve them?
One important part of connecting the frontend and backend was making sure that the API URL and request data matched the backend. The frontend uses the API URL from src/environments/environment.ts, which is set to http://localhost:3000/api for local development.

The AuthService sends HTTP requests to the backend endpoints and uses TypeScript interfaces to describe the expected request and response data. The frontend also handles API errors and displays useful messages. Both the frontend and backend must be running, and the backend must allow requests from the frontend origin through its CORS configuration.
8. If you were to add a user profile editing feature, how would you implement it using the patterns you learned?
I would add an Edit Profile component with an Angular Reactive Form for fields such as the user's name and age. I would use the AuthService to send the updated information to a protected backend endpoint.

After the backend successfully saves the changes, I would update the current-user Signal in the AuthService so the dashboard displays the latest profile information. I would also show loading, success, and error messages, and make sure the backend checks the user's JWT before allowing the update.
9. What security considerations are important in an Angular authentication application? How can token storage and XSS risks be handled?
The application should never expose passwords or other sensitive information in the frontend or in a JWT payload. All communication should use HTTPS in production. The backend must validate tokens and permissions for protected requests.

In this project, the JWT and current user are stored in localStorage. This is convenient, but JavaScript can access localStorage, so a successful cross-site scripting (XSS) attack could steal the token. To reduce this risk, the application should avoid unsafe HTML, use Angular's normal template escaping, validate and sanitize untrusted content where needed, and apply a strong Content Security Policy.

For stronger token protection, a production application can use secure, HttpOnly, SameSite cookies with appropriate CSRF protection. The backend must be configured to support the chosen cookie-based approach. Frontend route guards should not be treated as a replacement for backend authorization.
10. What Integrative Programming concepts did you demonstrate in this project?
This project demonstrates how a frontend and backend work together as one application. Angular components provide the user interface, Reactive Forms collect and validate user input, and the AuthService sends HTTP requests to the Node.js backend.

It also demonstrates REST API communication, JSON data exchange, JWT-based authentication, routing, reusable services, error handling, and separation of responsibilities. The frontend handles the user experience while the backend processes authentication requests and protects server-side resources.

## Notes
- The frontend depends on the backend API. Authentication features will not work correctly if the backend is not running or the API URL is incorrect.
- The production API URL in `src/environments/environment.prod.ts` is currently a placeholder and must be replaced before deployment.
- The current implementation stores the JWT in `localStorage`. Review the security discussion in Reflection Question 9 before using the application in production.