const axios = require('axios');
const querystring = require('querystring');
require('dotenv').config();

const test = async () => {
    try {
        const tenant = process.env.OUTLOOK_TENANT_ID || "0633a543-6686-4fab-8827-a0c99cf6735a";
        const tokenUrl = `https://login.microsoftonline.com/${tenant}/oauth2/v2.0/token`;
        const tokenData = {
            client_id: process.env.OUTLOOK_CLIENT_ID || "3726b145-5316-49dc-a3da-724d875c7d6e",
            scope: 'offline_access User.Read Mail.Read Mail.ReadWrite Mail.Send',
            code: "garbagecode",
            redirect_uri: process.env.OUTLOOK_REDIRECT_URI || "http://localhost:5000/api/v1/auth/outlook/callback",
            grant_type: 'authorization_code',
            client_secret: process.env.OUTLOOK_CLIENT_SECRET || "temp",
        };
        console.log("Sending data:", tokenData);
        await axios.post(tokenUrl, querystring.stringify(tokenData), {
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
        });
    } catch (err) {
        console.log("Error response data:", err.response?.data);
        console.log("Error message:", err.message);
    }
};

test();
