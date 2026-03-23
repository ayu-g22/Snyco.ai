import { Send, Sparkles, User, AlertCircle, CheckCircle } from 'lucide-react'
import { useState, useEffect } from 'react'
import './emailPreview.css'

const API_URL = 'http://localhost:5000/api/v1/emails';

const sanitizeEmailHTML = (html) => {
  if (!html) return '';

  return html
    .replace(/\sstyle="[^"]*"/gi, '')
    .replace(/\scolor="[^"]*"/gi, '');
};

const decodeHTML = (html) => {
  if (!html) return '';
  const txt = document.createElement('textarea');
  txt.innerHTML = html;
  return txt.value;
};

// Convert HTML reply → clean email text
const convertHtmlToEmailText = (html) => {
  if (!html) return '';

  const tempDiv = document.createElement("div");
  tempDiv.innerHTML = html;

  const paragraphs = Array.from(tempDiv.querySelectorAll("p"));

  if (paragraphs.length > 0) {
    return paragraphs
      .map(p => p.innerText.trim())
      .join("\n\n");
  }

  return tempDiv.innerText;
};

const EmailPreview = ({ email, provider = 'gmail' }) => {

  const [aiReply, setAiReply] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');

  const formatReply = (content) => {

    if (!content) return '';
    if (typeof content !== 'string') return '';

    if (content.trim().startsWith('<')) {
      return content;
    }

    const paragraphs = content.split(/\n\s*\n/);

    const html = paragraphs
      .map(p => `<p>${p.trim().replace(/\n/g, '<br/>')}</p>`)
      .join('');

    return `<div class="email-body">${html}</div>`;
  };


  useEffect(() => {

    if (!email?.id) return;

    setAiReply('');
    setError(null);
    setSuccessMsg('');
    setIsGenerating(false);

    const fetchSavedReply = async () => {

      try {

        const response = await fetch(`${API_URL}/saved-reply/${email.id}`);
        const data = await response.json();

        if (data.status === 'success' && data.data?.response) {

          const content = data.data.response.generatedReply;

          const formattedContent = formatReply(content);
          const htmlContent = decodeHTML(formattedContent);
          const sanitizedContent = sanitizeEmailHTML(htmlContent);

          setAiReply(sanitizedContent);

        }

      } catch (err) {
        console.error("Failed to load saved reply", err);
      }

    };

    fetchSavedReply();

  }, [email?.id]);


  const generateAIReply = async () => {

    if (!email) return;

    setIsGenerating(true);
    setError(null);
    setSuccessMsg('');

    try {

      const tokenKey =
        provider === 'outlook'
          ? 'outlook_access_token'
          : 'google_access_token';

      const emailKey =
        provider === 'outlook'
          ? 'outlook_user_email'
          : 'user_email';

      const nameKey =
        provider === 'outlook'
          ? 'outlook_user_name'
          : 'user_name';

      const token = localStorage.getItem(tokenKey);
      const userEmail = localStorage.getItem(emailKey);
      const userName = localStorage.getItem(nameKey) || userEmail || 'My Name';

      if (!token)
        throw new Error(`Please connect ${provider === 'outlook' ? 'Outlook' : 'Gmail'} first`);

      const response = await fetch(`${API_URL}/draft-reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          emailId: email.id,
          accessToken: token,
          userEmail,
          userName,
          provider: provider === 'outlook' ? 'outlook' : 'google'
        }),
      });

      if (!response.ok) {

        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.message || `Server Error: ${response.status}`);

      }

      const resJson = await response.json();

      let rawContent =
        resJson.data?.html_body ||
        resJson.data?.reply ||
        resJson.data ||
        '';

      if (typeof rawContent === 'object') {
        rawContent = JSON.stringify(rawContent);
      }

      const formattedContent = formatReply(rawContent);

      if (!formattedContent)
        throw new Error('AI returned empty content.');

      const sanitizedContent = sanitizeEmailHTML(formattedContent);

      setAiReply(sanitizedContent);

      await fetch(`${API_URL}/save-reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          emailId: email.id,
          userId: userEmail,
          generatedReply: sanitizedContent,
          subject: email.subject,
          sender: email.sender || email.from,
        }),
      });

    } catch (err) {

      console.error(err);
      setError(err.message || 'Failed to generate reply.');

    } finally {

      setIsGenerating(false);

    }

  };


  const handleSendReply = () => {

    if (!aiReply || !email) return;

    setIsSending(true);

    try {

      const recipient = encodeURIComponent(email.sender || email.from || '');
      const subject = encodeURIComponent(`Re: ${email.subject || ''}`);

      const bodyText = convertHtmlToEmailText(aiReply);

      const encodedBody = encodeURIComponent(bodyText);

      let composeUrl = '';

      if (provider === 'gmail') {

        composeUrl =
          `https://mail.google.com/mail/?view=cm&fs=1&to=${recipient}&su=${subject}&body=${encodedBody}`;

      }

      if (provider === 'outlook') {

        composeUrl =
          `https://outlook.office.com/mail/deeplink/compose?to=${recipient}&subject=${subject}&body=${encodedBody}`;

      }

      window.open(composeUrl, '_blank');

      setSuccessMsg('Opening compose window...');

    } catch (err) {

      setError('Failed to open email compose.');

    } finally {

      setIsSending(false);

    }

  };


  if (!email) {

    return (
      <div className="flex-1 flex items-center justify-center bg-black">
        <div className="text-center text-gray-400">
          <User className="w-12 h-12 mx-auto mb-4 text-gray-600" />
          <p>Select an email to view</p>
        </div>
      </div>
    );

  }


  return (

    <div className="flex-1 bg-black flex flex-col h-full">

      <div className="p-6 border-b border-gray-800">

        <h1 className="text-xl font-semibold text-white mb-1">
          {email.subject}
        </h1>

        <div className="text-sm text-gray-400 flex justify-between">
          <span>From: {email.sender || email.from}</span>
          <span>{email.time || email.date}</span>
        </div>

      </div>


      <div className="flex-1 p-6 overflow-y-auto">

        <div className="bg-gray-900 border border-gray-800 rounded-lg p-4 mb-6">

          <p className="text-gray-200 whitespace-pre-wrap">
            {email.preview || email.body || email.snippet}
          </p>

        </div>


        <div className="border-t border-gray-800 pt-6">

          <div className="flex items-center gap-2 mb-4">

            <Sparkles className="w-5 h-5 text-purple-400" />

            <h3 className="text-lg font-semibold text-white">
              AI Generated Reply
            </h3>

          </div>


          {error && (

            <div className="mb-4 p-3 bg-red-900/20 border border-red-800 rounded-lg flex items-center gap-2 text-red-400 text-sm">

              <AlertCircle className="w-4 h-4" />
              {error}

            </div>

          )}


          {successMsg && (

            <div className="mb-4 p-3 bg-green-900/20 border border-green-800 rounded-lg flex items-center gap-2 text-green-400 text-sm">

              <CheckCircle className="w-4 h-4" />
              {successMsg}

            </div>

          )}


          {!aiReply && !isGenerating && (

            <button
              onClick={generateAIReply}
              className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg"
            >
              Generate AI Reply
            </button>

          )}


          {isGenerating && (
            <div className="text-gray-300 mt-2">
              Generating reply...
            </div>
          )}


          {aiReply && (

            <div className="mt-4 space-y-4">

              <div className="bg-gray-900 border border-gray-700 rounded-lg p-4">

                <div
                  className="ai-reply-content prose prose-invert max-w-none"
                  style={{ minHeight: '150px' }}
                  dangerouslySetInnerHTML={{ __html: aiReply }}
                />

              </div>


              <div className="flex gap-3">

                <button
                  onClick={handleSendReply}
                  disabled={isSending}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg disabled:opacity-50 flex items-center gap-2"
                >
                  <Send size={16} />
                  {isSending ? 'Opening...' : 'Send Reply'}
                </button>


                <button
                  onClick={generateAIReply}
                  className="px-4 py-2 border border-gray-700 text-gray-400 rounded-lg"
                >
                  Regenerate
                </button>

              </div>

            </div>

          )}

        </div>

      </div>

    </div>

  );

};

export default EmailPreview;