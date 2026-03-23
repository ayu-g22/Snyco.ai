const axios = require('axios');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');
const Response = require('../models/responseModel'); // 👈 ADD THIS IMPORT

// URL of your running Python Service (FastAPI)
const PYTHON_SERVICE_URL = process.env.PYTHON_SERVICE_URL || 'http://127.0.0.1:8000';

// ... (Helper functions: getBody, getHTMLPart, fetchEmailFromGmail remain the same) ...
const getBody = (message) => {
  let encodedBody = '';
  if (!message.parts) {
    encodedBody = message.body.data;
  } else {
    encodedBody = getHTMLPart(message.parts);
  }
  return encodedBody ? Buffer.from(encodedBody, 'base64').toString('utf-8') : '';
};

const getHTMLPart = (arr) => {
  for (let x = 0; x < arr.length; x++) {
    if (!arr[x].parts) {
      if (arr[x].mimeType === 'text/html') {
        return arr[x].body.data;
      }
    } else {
      return getHTMLPart(arr[x].parts);
    }
  }
  return '';
};

const fetchEmailFromGmail = async (emailId, accessToken) => {
  const response = await axios.get(
    `https://gmail.googleapis.com/gmail/v1/users/me/messages/${emailId}?format=full`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );
  return response.data;
};

const fetchEmailFromOutlook = async (emailId, accessToken) => {
  const response = await axios.get(
    `https://graph.microsoft.com/v1.0/me/messages/${emailId}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );
  return response.data;
};

exports.getRecentEmails = catchAsync(async (req, res, next) => {
  let accessToken = req.headers.authorization?.split(' ')[1] || req.query.accessToken;
  const provider = req.query.provider || 'gmail';

  if (!accessToken) {
    return next(new AppError(401, 'fail', 'Access token is required'));
  }

  try {
    let emails = [];

    if (provider === 'outlook') {
      const outlookResponse = await axios.get(
        'https://graph.microsoft.com/v1.0/me/messages?$top=10&$select=id,subject,bodyPreview,from,receivedDateTime',
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );

      emails = outlookResponse.data.value.map(msg => ({
        id: msg.id,
        snippet: msg.bodyPreview,
        subject: msg.subject || '(No Subject)',
        from: msg.from ? `${msg.from.emailAddress.name} <${msg.from.emailAddress.address}>` : 'Unknown',
        date: msg.receivedDateTime,
      }));
    } else {
      // Default to Gmail
      const listResponse = await axios.get(
        'https://gmail.googleapis.com/gmail/v1/users/me/messages',
        {
          params: { maxResults: 10 },
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );

      const messages = listResponse.data.messages || [];

      if (messages.length > 0) {
        const emailPromises = messages.map((msg) =>
          axios.get(
            `https://gmail.googleapis.com/gmail/v1/users/me/messages/${msg.id}?format=full`,
            { headers: { Authorization: `Bearer ${accessToken}` } }
          )
        );

        const emailResponses = await Promise.all(emailPromises);

        emails = emailResponses.map((response) => {
          const data = response.data;
          const headers = data.payload.headers;

          const subject = headers.find((h) => h.name === 'Subject')?.value || '(No Subject)';
          const from = headers.find((h) => h.name === 'From')?.value || 'Unknown';
          const date = headers.find((h) => h.name === 'Date')?.value;

          return {
            id: data.id,
            snippet: data.snippet,
            subject,
            from,
            date,
          };
        });
      }
    }

    res.status(200).json({
      status: 'success',
      results: emails.length,
      data: { emails },
    });

  } catch (error) {
    if (provider === 'outlook') {
        console.error("DEBUG: Outlook Token Length:", accessToken?.length);
        console.error("DEBUG: Microsoft Graph Error Response:", error.response?.data);
    }
    console.error(`error fetching emails from ${provider} api:`, error.response?.data || error.message);
    
    const statusCode = error.response?.status || 500;
    let errorMessage = error.response?.data?.error?.message || error.message;

    // Specific Handling for Outlook / Microsoft Graph errors
    if (provider === 'outlook' && error.response?.data?.error) {
      const msError = error.response.data.error;
      
      if (msError.code === 'MailboxNotEnabled' || msError.code === 'ResourceNotFound') {
        // This usually means the Microsoft account exists, but doesn't have an Outlook inbox
        // (common when using a @gmail.com address as a Microsoft ID)
        errorMessage = "Your Microsoft account doesn't have an Outlook mailbox. Please use a @outlook.com or @hotmail.com account.";
        
        // Return a 400 (Bad Request) instead of 401 or 500
        // This prevents the frontend from thinking the SESSION is bad and redirecting to login
        return next(new AppError(400, 'fail', errorMessage));
      }
    }

    return next(
      new AppError(
        statusCode,
        'error',
        `Failed to fetch emails: ${errorMessage}`
      )
    );
  }
});


// --- AI INTEGRATION FUNCTIONS ---

exports.summarizeEmail = catchAsync(async (req, res, next) => {
  // ... existing code ...
  const { emailId, accessToken } = req.body;

  if (!emailId || !accessToken) {
    return next(new AppError(400, 'fail', 'emailId and accessToken required'));
  }

  try {
    // A. Get Email Content from Gmail
    const emailData = await fetchEmailFromGmail(emailId, accessToken);

    const headers = emailData.payload.headers;
    const subject = headers.find((h) => h.name === 'Subject')?.value || 'No Subject';
    const bodyContent = getBody(emailData.payload);

    // B. Call Python Service
    // Python expects: { body, subject }
    const aiResponse = await axios.post(`${PYTHON_SERVICE_URL}/summarize`, {
      subject: subject,
      body: bodyContent
    });

    res.status(200).json({
      status: 'success',
      data: aiResponse.data // { summary: "..." }
    });

  } catch (error) {
    const msg = error.response?.data?.detail || error.message;
    return next(new AppError(503, 'error', `AI Service Error: ${msg}`));
  }
});

exports.draftReply = catchAsync(async (req, res, next) => {
  // ... existing code ...
  // ✅ FIX 1: Extract 'userName' from the request body
  const { emailId, accessToken, userEmail, userName } = req.body;

  if (!emailId || !accessToken) {
    return next(new AppError(400, 'fail', 'emailId and accessToken required'));
  }

  try {
    // A. Get Email Content from Gmail
    const emailData = await fetchEmailFromGmail(emailId, accessToken);

    const headers = emailData.payload.headers;
    const subject = headers.find((h) => h.name === 'Subject')?.value || 'No Subject';
    const from = headers.find((h) => h.name === 'From')?.value || 'Unknown';
    const bodyContent = getBody(emailData.payload);

    // B. Call Python Service
    const payload = {
      subject: subject,
      body: bodyContent,
      sender_email: userEmail || 'me@example.com',
      from_email: from,
      user_name: userName || "My Name" // ✅ FIX 2: Pass the name to Python
    };

    const aiResponse = await axios.post(`${PYTHON_SERVICE_URL}/draft-reply`, payload);

    res.status(200).json({
      status: 'success',
      data: aiResponse.data
    });

  } catch (error) {
    // ✅ FIX 3: Better error handling to see the REAL error
    let msg = error.message;

    if (error.response) {
      // If Python returned an error response
      if (typeof error.response.data === 'object') {
        // Stringify the object so you don't get "[object Object]"
        msg = JSON.stringify(error.response.data);
      } else {
        msg = error.response.data;
      }
    }

    console.error("AI Service Error Detail:", msg); // Log it to your terminal
    return next(new AppError(503, 'error', `AI Service Error: ${msg}`));
  }
});

exports.saveGeneratedReply = catchAsync(async (req, res, next) => {
  const { emailId, userId, generatedReply, subject, sender } = req.body;

  if (!emailId || !generatedReply) {
    return next(new AppError(400, 'fail', 'emailId and generatedReply are required'));
  }

  // Upsert: Update if exists, Create if not
  const savedResponse = await Response.findOneAndUpdate(
    { emailId: emailId },
    {
      userId,
      originalSubject: subject,
      originalSender: sender,
      generatedReply,
      status: 'draft',
      lastUpdated: Date.now()
    },
    { new: true, upsert: true, runValidators: true }
  );

  res.status(200).json({
    status: 'success',
    data: { response: savedResponse }
  });
});

// ✅ NEW: Get Saved Reply to persist it on refresh
exports.getSavedReply = catchAsync(async (req, res, next) => {
  const { emailId } = req.params;

  const savedResponse = await Response.findOne({ emailId });

  res.status(200).json({
    status: 'success',
    data: { response: savedResponse } // Can be null if not found
  });
});