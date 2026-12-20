# JobTrack Authentication Architecture

## 1. Authentication Overview

JobTrack uses JWT-based authentication to authenticate users.

## 2. Registration and Login

- Registration file: [actual file path]
- Login file: [actual file path]
- JWT creation function: [actual function]

## 3. JWT Configuration

- JWT secret configuration: [actual configuration]
- Token expiry: [verified expiry value]

## 4. Authentication Middleware

- protect middleware: [how it verifies the token]
- authorizeRoles middleware: [how it checks user permissions]

## 5. Frontend Authentication

- Token storage: [actual storage location]
- Token key: [verified key]
- API authorization header: [verified implementation]

## 6. Logout

[Explain how the application logs out the user.]

## 7. Security Observations

[List the weaknesses you actually identified.]

## 8. Independent Verification

I reviewed the relevant source files and checked browser Local Storage and Network request headers.

## 9. Conclusion

This activity helped me understand the authentication flow and how the frontend and backend communicate securely using JWT-based authentication.