// controllers/googleController.js
const axios = require("axios");
const querystring = require("querystring");

exports.googleAuthURL = (req, res) => {
  const params = querystring.stringify({
    client_id: process.env.GOOGLE_CLIENT_ID,
    redirect_uri: process.env.GOOGLE_REDIRECT_URI,
    response_type: "code",
    access_type: "offline",
    prompt: "consent",
    scope: [
      "openid",
      "email",
      "profile",
      "https://www.googleapis.com/auth/gmail.readonly",
      "https://www.googleapis.com/auth/gmail.modify"
    ].join(" "),
  });

  return res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
};

exports.googleCallback = async (req, res) => {
  const { code } = req.query;

  try {
    const tokenData = {
      code,
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      redirect_uri: process.env.GOOGLE_REDIRECT_URI,
      grant_type: "authorization_code",
    };

    const response = await axios.post(
      "https://oauth2.googleapis.com/token",
      querystring.stringify(tokenData),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );

    // response.data contains:
    // access_token, refresh_token, id_token, expires_in, etc.

    console.log("REFRESH TOKEN:", response.data.refresh_token);

    return res.json({
      message: "Google OAuth Success",
      refresh_token: response.data.refresh_token,
      access_token: response.data.access_token,
      expires_in: response.data.expires_in,
    });
  } catch (err) {
    console.error("Google Token Error:", err.response?.data || err);
    return res.status(500).json({ message: "Failed to exchange code" });
  }
};
