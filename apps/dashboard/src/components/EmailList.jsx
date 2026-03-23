import { Clock, User, Loader2, LogOut } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import LogoutModal from './LogoutModal'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const EmailList = ({ onSelectEmail, selectedEmail }) => {
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const provider = searchParams.get('provider');

  useEffect(() => {
    const fetchEmails = async () => {
      console.log(`Attempting to fetch ${provider || 'default'} emails from:`, `${API_URL}/emails/list`);
      try {
        const googleToken = localStorage.getItem('google_access_token');
        const outlookToken = localStorage.getItem('outlook_access_token');
        
        let token = null;
        const currentProvider = provider || 'gmail';

        if (currentProvider === 'outlook') {
          token = (outlookToken && outlookToken !== 'undefined' && outlookToken !== 'null') ? outlookToken : null;
        } else {
          token = (googleToken && googleToken !== 'undefined' && googleToken !== 'null') ? googleToken : null;
        }

        if (!token) {
          console.warn(`No valid access token found for ${currentProvider} provider`);
          navigate(currentProvider === 'outlook' ? '/outlook' : '/gmail');
          return;
        }

        const response = await fetch(`${API_URL}/emails/list?provider=${currentProvider}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        console.log(`Fetch response for ${currentProvider}:`, response.status);

        if (response.status === 401) {
          console.warn(`Unauthorized (401) for ${currentProvider}. Clearing token...`);
          if (currentProvider === 'outlook') {
            localStorage.removeItem('outlook_access_token');
          } else {
            localStorage.removeItem('google_access_token');
          }
          navigate(currentProvider === 'outlook' ? '/outlook' : '/gmail');
          return;
        }

        if (!response.ok) {
          const errorBody = await response.text();
          console.error("Fetch failed with status:", response.status, "Body:", errorBody);
          throw new Error(`(${response.status}) ${errorBody || 'Failed to fetch emails'}`);
        }

        const data = await response.json();
        console.log("Emails fetched successfully:", data.data?.emails?.length);

        // Data is now formatted by the backend to have: id, snippet, subject, from, date
        const formattedEmails = data.data.emails.map(email => ({
          id: email.id,
          sender: email.from.split('<')[0].replace(/"/g, '').trim(),
          email: email.from.match(/<(.+)>/)?.[1] || email.from,
          subject: email.subject,
          preview: email.snippet,
          time: new Date(email.date).toLocaleDateString(),
          unread: true 
        }));

        setEmails(formattedEmails);
      } catch (err) {
        console.error(err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchEmails();
  }, [provider, navigate]);

  const handleLogout = () => {
    if (provider === 'outlook') {
      localStorage.removeItem('outlook_access_token');
      localStorage.removeItem('outlook_refresh_token');
      localStorage.removeItem('outlook_user_email');
      navigate('/outlook');
    } else {
      localStorage.removeItem('google_access_token');
      localStorage.removeItem('user_email');
      localStorage.removeItem('user_name');
      localStorage.removeItem('google_user_id');
      navigate('/gmail');
    }
    setShowLogoutModal(false);
  }

  if (loading) {
    return (
      <div className="w-96 bg-black border-r border-gray-800 flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-96 bg-black border-r border-gray-800 p-6 text-red-400">
        Error: {error}. Please reconnect {provider === 'outlook' ? 'Outlook' : 'Gmail'}.
      </div>
    );
  }

  return (
    <div className="w-96 bg-black border-r border-gray-800 flex flex-col">
      <div className="p-4 border-b border-gray-800 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">Inbox</h2>
          <p className="text-sm text-gray-400">{emails.length} emails</p>
        </div>
        <button
          onClick={() => setShowLogoutModal(true)}
          title={`Logout from ${provider === 'outlook' ? 'Outlook' : 'Gmail'}`}
          className="p-2 hover:bg-white/5 rounded-lg transition-colors text-gray-400 hover:text-red-400 group"
        >
          <LogOut className="w-5 h-5 transition-transform group-hover:scale-110" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {emails.map((email) => (
          <div
            key={email.id}
            onClick={() => onSelectEmail(email)}
            className={`p-4 border-b border-gray-800 cursor-pointer hover:bg-gray-900 transition-colors ${selectedEmail?.id === email.id ? 'bg-gray-900' : ''
              }`}
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center flex-shrink-0">
                <User className="w-5 h-5 text-gray-300" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h3 className={`text-sm font-medium truncate ${email.unread ? 'text-white' : 'text-gray-300'
                    }`}>
                    {email.sender}
                  </h3>
                  <div className="flex items-center gap-1 text-xs text-gray-400">
                    <Clock className="w-3 h-3" />
                    {email.time}
                  </div>
                </div>

                <p className={`text-sm truncate mb-1 ${email.unread ? 'text-white font-medium' : 'text-gray-300'
                  }`}>
                  {email.subject}
                </p>

                <p className="text-xs text-gray-400 truncate">
                  {email.preview}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <LogoutModal
        isOpen={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        onConfirm={handleLogout}
      />
    </div>
  )
}

export default EmailList
