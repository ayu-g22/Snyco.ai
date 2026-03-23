import { Briefcase, ArrowRight, CheckCircle2, LayoutDashboard, LogOut } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import LogoutModal from '../components/LogoutModal'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const ConnectOutlook = () => {
    const [isVisible, setIsVisible] = useState(false)
    const [isConnecting, setIsConnecting] = useState(false)
    const [isConnected, setIsConnected] = useState(false)
    const [userEmail, setUserEmail] = useState('')
    const [showLogoutModal, setShowLogoutModal] = useState(false)
    const navigate = useNavigate()

    useEffect(() => {
        setIsVisible(true)

        // Check if already connected via localStorage
        const savedToken = localStorage.getItem('outlook_access_token')
        const savedEmail = localStorage.getItem('outlook_user_email')

        if (savedToken && savedToken !== 'undefined' && savedToken !== 'null') {
            setIsConnected(true)
            setUserEmail(savedEmail || 'Connected Account')
        }
    }, [])

    const handleConnect = () => {
        if (isConnecting) return;
        setIsConnecting(true)
        console.log("Redirecting to backend Outlook auth...");
        
        // Use the backend's redirect flow
        window.location.href = `${API_URL}/auth/outlook/auth`;
    }

    const handleLogout = async () => {
        localStorage.removeItem('outlook_access_token')
        localStorage.removeItem('outlook_refresh_token')
        localStorage.removeItem('outlook_user_email')
        setIsConnected(false)
        setUserEmail('')
        setShowLogoutModal(false)
    }

    return (
        <div className="flex items-center justify-center h-full w-full bg-transparent relative overflow-hidden">
            <div className="max-w-md w-full mx-4 relative z-10">
                <div className={`text-center transition-all duration-1000 transform ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
                    }`}>
                    <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-8">
                        <Briefcase className="w-8 h-8 text-white" />
                    </div>

                    <h1 className="text-2xl font-semibold text-white mb-4">
                        {isConnected ? 'Outlook Connected' : 'Connect Outlook'}
                    </h1>
                    <p className="text-gray-400 mb-8">
                        {isConnected
                            ? `Your Outlook account (${userEmail}) is connected and syncing.`
                            : 'Securely connect your Outlook account to start automating email responses with AI'}
                    </p>

                    {!isConnected ? (
                        <button
                            onClick={handleConnect}
                            disabled={isConnecting}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 mb-8"
                        >
                            {isConnecting ? (
                                <>
                                    <div className="animate-spin w-4 h-4 border-2 border-white/30 border-t-white rounded-full"></div>
                                    <span>Connecting...</span>
                                </>
                            ) : (
                                <>
                                    <span>Connect Outlook Account</span>
                                    <ArrowRight className="w-4 h-4" />
                                </>
                            )}
                        </button>
                    ) : (
                        <div className="space-y-4 mb-8">
                            <div className="flex items-center justify-center gap-2 py-3 px-6 bg-white/5 border border-white/10 rounded-lg text-green-400 font-medium">
                                <CheckCircle2 className="w-5 h-5" />
                                <span>Account Sync Active</span>
                            </div>
                            <button
                                onClick={() => navigate('/dashboard?provider=outlook')}
                                className="w-full bg-white hover:bg-gray-100 text-black font-medium py-3 px-6 rounded-lg transition-all duration-300 flex items-center justify-center gap-2"
                            >
                                <LayoutDashboard className="w-4 h-4" />
                                <span>Open Inbox Dashboard</span>
                            </button>
                            <button
                                onClick={() => setShowLogoutModal(true)}
                                className="w-full bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 font-medium py-3 px-6 rounded-lg transition-all duration-300 flex items-center justify-center gap-2"
                            >
                                <LogOut className="w-4 h-4" />
                                <span>Disconnect Outlook</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <LogoutModal
                isOpen={showLogoutModal}
                onClose={() => setShowLogoutModal(false)}
                onConfirm={handleLogout}
            />
        </div>
    )
}

export default ConnectOutlook
