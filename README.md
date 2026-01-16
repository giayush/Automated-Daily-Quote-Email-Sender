# Daily Quote Email Sender

A minimal, beautiful web application that allows users to subscribe to daily motivational quotes sent via email.

## Features

- **Frontend**: Clean, glassmorphism-inspired UI.
- **Backend**: Node.js & Express.
- **Email**: Uses Nodemailer to send emails.
- **Automation**: `node-cron` schedules daily emails at 9:00 AM.
- **Persistence**: Subscribers are stored in a JSON file.

## Setup Instructions

### 1. Prerequisites
Ensure you have [Node.js](https://nodejs.org/) installed on your machine.

### 2. Installation
Open your terminal in the project directory and run:

```bash
npm install
```

### 3. Configuration (Optional)
By default, the application uses a test email service (Ethereal Email) or mock logging if credentials aren't set. To send real emails, edit `server.js` and update the `transporter` configuration with your SMTP details (e.g., Gmail).

```javascript
// In server.js used in transporter creation
auth: {
    user: 'your-email@gmail.com',
    pass: 'your-app-password'
}
```

### 4. Running the Server
Start the application:

```bash
npm start
```
The server will start at `http://localhost:3000`.

### 5. Usage
1. Open `http://localhost:3000` in your browser.
2. Enter your email and click **Subscribe**.
3. To test the email sending manually without waiting for 9:00 AM, visit:
   `http://localhost:3000/sendQuote`

## Project Structure

- `server.js`: Main backend logic (Express, Cron, Nodemailer).
- `public/`: Frontend files.
  - `index.html`: Main HTML file.
  - `style.css`: Styling (Glassmorphism).
  - `script.js`: Client-side logic.
- `subscribers.json`: Stores the list of subscribed emails.

## License
ISC
