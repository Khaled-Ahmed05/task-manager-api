import sgMail from '@sendgrid/mail'

sgMail.setApiKey(process.env.SENDGRID_API_KEY)

var sendWelcomeEmail = (email, name) => {
    sgMail.send({
        to: email,
        from: 'testforkhaled@gmail.com',
        subject: 'Thanks for joining in!',
        text: `Welcome to Task manager app, ${name}. Let me know how you get along with the app.`,
    })
}

var sendCancellationEmail = (email, name) => {
    sgMail.send({
        to: email,
        from: 'testforkhaled@gmail.com',
        subject: 'Sorry to see you go!',
        text: `Goodbye, ${name}. I hope to see you back sometime soon.`,
    })
}

export { sendWelcomeEmail, sendCancellationEmail }