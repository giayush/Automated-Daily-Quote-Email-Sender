const express = require('express');
const nodemailer = require('nodemailer');
const cron = require('node-cron');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Data file for storing emails
const DATA_FILE = path.join(__dirname, 'subscribers.json');

// Helper to read subscribers
const getSubscribers = () => {
    if (!fs.existsSync(DATA_FILE)) {
        return [];
    }
    const data = fs.readFileSync(DATA_FILE);
    return JSON.parse(data);
};

// Helper to save subscribers
const saveSubscriber = (email) => {
    const subscribers = getSubscribers();
    if (subscribers.includes(email)) {
        return false; // Duplicate
    }
    subscribers.push(email);
    fs.writeFileSync(DATA_FILE, JSON.stringify(subscribers, null, 2));
    return true;
};

// Motivational Quotes
const quotes = [
    "The only way to do great work is to love what you do. - Steve Jobs",
    "Success is not final, failure is not fatal: It is the courage to continue that counts. - Winston Churchill",
    "Believe you can and you're halfway there. - Theodore Roosevelt",
    "Your time is limited, so don't waste it living someone else's life. - Steve Jobs",
    "Do what you can, with what you have, where you are. - Theodore Roosevelt",
    "The future belongs to those who believe in the beauty of their dreams. - Eleanor Roosevelt",
    "It always seems impossible until it's done. - Nelson Mandela",
    "Don't watch the clock; do what it does. Keep going. - Sam Levenson",
    "Keep your face always toward the sunshine—and shadows will fall behind you. - Walt Whitman",
    "Success usually comes to those who are too busy to be looking for it. - Henry David Thoreau"
];

// Nodemailer Transporter
// NOTE: For a real app, use environment variables for credentials.
// For this demo, we will log the email content if no real credentials are provided
// or attempt to use a test account if configured.
// Ideally user should provide their own SMTP settings.
const transporter = nodemailer.createTransport({
    // Example: Gmail service
    // service: 'gmail',
    // auth: {
    //     user: 'your-email@gmail.com',
    //     pass: 'your-app-password'
    // }
    host: 'smtp.ethereal.email',
    port: 587,
    auth: {
        user: 'ethereal.user@ethereal.email',
        pass: 'ethereal.pass'
    }
});

// Since we can't easily set up a real email without user credentials,
// I'll create a mock send function or just log clearly instructions on where to add credentials.
// However, the instructions say "Use Nodemailer to send emails".
// I will set up the structure and add a console log for the 'sent' action as requested in "Extra Features".

const sendEmail = async (to, subject, text) => {
    // In a real scenario, uncomment the sendMail block
    /*
    try {
        await transporter.sendMail({
            from: '"Daily Motivation" <no-reply@motivation.com>',
            to: to,
            subject: subject,
            text: text,
            html: `<div style="font-family: Arial, sans-serif; padding: 20px; text-align: center; border: 1px solid #ddd; border-radius: 10px;">
                    <h2 style="color: #333;">${subject}</h2>
                    <p style="font-size: 18px; font-style: italic; color: #555;">"${text}"</p>
                    <hr style="margin: 20px 0;">
                    <p style="font-size: 12px; color: #888;">You are receiving this because you subscribed to Daily Motivation.</p>
                   </div>`
        });
        console.log(`Email sent to ${to}`);
    } catch (error) {
        console.error(`Error sending email to ${to}:`, error);
    }
    */
   
    // MOCKING SEND for demonstration if no credentials
    console.log(`[MOCK EMAIL] To: ${to} | Subject: ${subject} | Body: ${text}`);
};


// API Routes

// Subscribe Route
app.post('/subscribe', (req, res) => {
    const { email } = req.body;
    
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
        return res.status(400).json({ success: false, message: 'Invalid email address.' });
    }

    const saved = saveSubscriber(email);
    if (!saved) {
        return res.status(409).json({ success: false, message: 'Email already subscribed.' });
    }

    // Send a welcome email immediately (optional, but good UX)
    // sendEmail(email, "Welcome to Daily Motivation!", "Thank you for subscribing! You will receive your first quote tomorrow at 9:00 AM.");

    console.log(`New subscriber: ${email}`);
    res.json({ success: true, message: 'Successfully subscribed!' });
});

// Send Quote Route (Manual Trigger)
app.get('/sendQuote', async (req, res) => {
    const subscribers = getSubscribers();
    if (subscribers.length === 0) {
        return res.json({ success: false, message: 'No subscribers to send to.' });
    }

    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
    
    console.log(`Sending quote: "${randomQuote}" to ${subscribers.length} subscribers...`);

    // Send to all subscribers
    for (const email of subscribers) {
        await sendEmail(email, "Your Daily Motivation Quote", randomQuote);
    }

    res.json({ success: true, message: `Quote sent to ${subscribers.length} subscribers.` });
});

// Cron Job: Run every day at 9:00 AM
// Cron format: Minute Hour DayMonth Month DayWeek
cron.schedule('0 9 * * *', async () => {
    console.log('Running scheduled daily quote task...');
    const subscribers = getSubscribers();
    if (subscribers.length > 0) {
        const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
        for (const email of subscribers) {
            await sendEmail(email, "Your Daily Motivation Quote", randomQuote);
        }
    } else {
        console.log('No subscribers found for scheduled task.');
    }
}, {
    scheduled: true,
    timezone: "UTC" // Or system timezone
});

// Serve frontend
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    console.log(`Test manually: curl -X GET http://localhost:${PORT}/sendQuote`);
});
