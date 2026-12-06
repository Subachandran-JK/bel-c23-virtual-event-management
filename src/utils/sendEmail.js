// fake email sender, it only logs the mail to the console
// in a real app this would use a mail service like nodemailer
const sendEmail = (to, subject, text) => {
    return new Promise((resolve) => {
        // small delay so it behaves like a real email service
        setTimeout(() => {
            console.log(`Email sent to ${to}`);
            console.log(`Subject: ${subject}`);
            console.log(text);
            resolve();
        }, 500);
    });
};

module.exports = { sendEmail };
