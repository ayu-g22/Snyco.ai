const axios = require('axios');
const querystring = require('querystring');

exports.getAuthURL = (req, res) => {
    const params = querystring.stringify({
        client_id: process.env.OUTLOOK_CLIENT_ID,
        response_type: 'code',
        redirect_uri: process.env.OUTLOOK_REDIRECT_URI || 'http://localhost:5000/api/v1/auth/outlook/callback',
        response_mode: 'query',
        scope: 'offline_access User.Read Mail.Read Mail.ReadWrite Mail.Send',
        state: '12345', // In production, use a secure random string
    });

    const tenant = process.env.OUTLOOK_TENANT_ID || 'common';
    const authUrl = `https://login.microsoftonline.com/${tenant}/oauth2/v2.0/authorize?${params}`;

    res.redirect(authUrl);
};

exports.callback = async (req, res) => {
    const { code, error, error_description } = req.query;

    if (error) {
        console.error('Outlook OAuth Error:', error, error_description);
        return res.status(400).json({ message: error_description || 'OAuth failed' });
    }

    try {
        const tenant = process.env.OUTLOOK_TENANT_ID || 'common';
        const tokenUrl = `https://login.microsoftonline.com/${tenant}/oauth2/v2.0/token`;

        const redirectUri = process.env.OUTLOOK_REDIRECT_URI || 'http://localhost:5000/api/v1/auth/outlook/callback';

        const tokenData = {
            client_id: process.env.OUTLOOK_CLIENT_ID,
            code,
            redirect_uri: redirectUri,
            grant_type: 'authorization_code',
            client_secret: process.env.OUTLOOK_CLIENT_SECRET, // Required for web apps
        };

        const response = await axios.post(
            tokenUrl,
            querystring.stringify(tokenData),
            {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
            }
        );

        // In a real app, you'd save these to the database for the user.
        // For this demo, we'll send them back or redirect to frontend success.
        const { access_token, refresh_token, expires_in } = response.data;

        // Redirect to frontend success page with token (Note: passing in URL is insecure, but matches the simplified pattern for this demo/Gmail)
        // Better: use a secure session or temporary cookie
        const frontendBase = process.env.FRONTEND_URL || 'http://localhost:3000';
        const frontendUrl = `${frontendBase}/outlook/success?access_token=${encodeURIComponent(access_token)}&refresh_token=${encodeURIComponent(refresh_token || '')}`;

        res.redirect(frontendUrl);
    } catch (err) {

        console.error("===== OUTLOOK TOKEN ERROR =====");

        if (err.response) {
            console.error("Status:", err.response.status);
            console.error("Data:", err.response.data);
        } else {
            console.error("Error:", err.message);
        }

        res.status(500).json({
            message: 'Failed to exchange Outlook code',
            details: err.response?.data || err.message
        });
    }
};
