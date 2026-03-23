import { MessageSquare, ArrowRight, CheckCircle2, LayoutDashboard, LogOut, Shield, Zap } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import LogoutModal from '../components/LogoutModal'

const ConnectWhatsApp = () => {
    const [isVisible, setIsVisible] = useState(false)
    const [isConnecting, setIsConnecting] = useState(false)
    const [isConnected, setIsConnected] = useState(false)
    const [userPhone, setUserPhone] = useState('')
    const [showLogoutModal, setShowLogoutModal] = useState(false)
    const navigate = useNavigate()

    // Replace with your Meta App ID from .env
    const WHATSAPP_APP_ID = import.meta.env.VITE_WHATSAPP_APP_ID || 'YOUR_META_APP_ID'

    useEffect(() => {
        setIsVisible(true)
        console.log('ConnectWhatsApp mounted. App ID:', WHATSAPP_APP_ID)

        const savedToken = localStorage.getItem('whatsapp_access_token')
        const savedWabaId = localStorage.getItem('whatsapp_waba_id')
        const savedPhone = localStorage.getItem('whatsapp_user_phone')

        if (savedToken && savedWabaId) {
            setIsConnected(true)
            setUserPhone(savedPhone || 'Connected Account')
        }

        if (!window.FB) {
            console.log('Loading Meta SDK script...')
            const script = document.createElement('script')
            script.src = "https://connect.facebook.net/en_US/sdk.js"
            script.async = true
            script.defer = true
            script.onload = () => {
                console.log('Meta SDK script loaded. Initializing SDK...')
                try {
                    window.FB.init({
                        appId: WHATSAPP_APP_ID === 'YOUR_META_APP_ID' ? 'invalid_id' : WHATSAPP_APP_ID,
                        autoLogAppEvents: true,
                        xfbml: true,
                        version: 'v21.0'
                    })
                    console.log('Meta SDK initialized.')
                } catch (e) {
                    console.error('FB.init error:', e)
                }
            }
            script.onerror = () => {
                console.error('Failed to load Meta SDK script.')
            }
            document.head.appendChild(script)
        }
    }, [WHATSAPP_APP_ID])

    const handleConnect = () => {
        console.log('handleConnect triggered.')
        if (!window.FB) {
            console.error('window.FB is not defined.')
            alert('Meta SDK not loaded yet. Please try again in a moment.')
            return
        }

        if (WHATSAPP_APP_ID === 'YOUR_META_APP_ID') {
            console.error('WHATSAPP_APP_ID is still default placeholder.')
            alert('Please set VITE_WHATSAPP_APP_ID in your .env file before connecting.')
            return
        }

        setIsConnecting(true)

        // Fallback to reset connecting state if window regains focus without callback
        const handleFocus = () => {
            console.log('Window regained focus. Checking state...')
            setTimeout(() => {
                setIsConnecting(false)
                window.removeEventListener('focus', handleFocus)
            }, 2000)
        }
        window.addEventListener('focus', handleFocus)

        console.log('Calling FB.login...')
        try {
            window.FB.login((response) => {
                console.log('FB.login callback response:', response)
                window.removeEventListener('focus', handleFocus)

                if (response.authResponse) {
                    const accessToken = response.authResponse.accessToken
                    localStorage.setItem('whatsapp_access_token', accessToken)
                    localStorage.setItem('whatsapp_waba_id', 'simulated_waba_id')
                    localStorage.setItem('whatsapp_user_phone', 'WhatsApp Business')

                    setIsConnected(true)
                    setUserPhone('WhatsApp Business')
                    setIsConnecting(false)
                    navigate('/dashboard')
                } else {
                    console.log('User login failed or cancelled.')
                    setIsConnecting(false)
                }
            }, {
                scope: 'whatsapp_business_management,whatsapp_business_messaging',
                extras: {
                    feature: 'whatsapp_embedded_signup',
                    setup: {}
                }
            })
        } catch (error) {
            console.error('Exception in FB.login:', error)
            setIsConnecting(false)
            window.removeEventListener('focus', handleFocus)
            alert('An unexpected error occurred. Check the console for details.')
        }
    }


    const handleLogout = () => {
        localStorage.removeItem('whatsapp_access_token')
        localStorage.removeItem('whatsapp_waba_id')
        localStorage.removeItem('whatsapp_user_phone')
        setIsConnected(false)
        setUserPhone('')
        setShowLogoutModal(false)
    }

    return (
        <div className="flex items-center justify-center h-full w-full bg-transparent relative overflow-hidden">
            <div className="max-w-md w-full mx-4 relative z-10">
                <div className={`text-center transition-all duration-1000 transform ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
                    }`}>
                    <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-8">
                        <MessageSquare className="w-8 h-8 text-white" />
                    </div>

                    <h1 className="text-2xl font-semibold text-white mb-4">
                        {isConnected ? 'WhatsApp Connected' : 'Connect WhatsApp'}
                    </h1>
                    <p className="text-gray-400 mb-8">
                        {isConnected
                            ? `Your WhatsApp Business account is connected and ready.`
                            : 'Link your WhatsApp Business account to start automating messages with AI.'}
                    </p>

                    {!isConnected ? (
                        <button
                            onClick={handleConnect}
                            disabled={isConnecting}
                            className="w-full bg-green-500 hover:bg-green-600 text-white font-medium py-3 px-6 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 mb-8"
                        >
                            {isConnecting ? (
                                <>
                                    <div className="animate-spin w-4 h-4 border-2 border-white/30 border-t-white rounded-full"></div>
                                    <span>Connecting...</span>
                                </>
                            ) : (
                                <>
                                    <span>Connect WhatsApp</span>
                                    <ArrowRight className="w-4 h-4" />
                                </>
                            )}
                        </button>
                    ) : (
                        <div className="space-y-4 mb-8">
                            <div className="flex items-center justify-center gap-2 py-3 px-6 bg-white/5 border border-white/10 rounded-lg text-green-400 font-medium">
                                <CheckCircle2 className="w-5 h-5" />
                                <span>WhatsApp Sync Active</span>
                            </div>
                            <button
                                onClick={() => navigate('/dashboard')}
                                className="w-full bg-white hover:bg-gray-100 text-black font-medium py-3 px-6 rounded-lg transition-all duration-300 flex items-center justify-center gap-2"
                            >
                                <LayoutDashboard className="w-4 h-4" />
                                <span>Open Dashboard</span>
                            </button>
                            <button
                                onClick={() => setShowLogoutModal(true)}
                                className="w-full bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 font-medium py-3 px-6 rounded-lg transition-all duration-300 flex items-center justify-center gap-2"
                            >
                                <LogOut className="w-4 h-4" />
                                <span>Disconnect WhatsApp</span>
                            </button>
                        </div>
                    )}

                    <div className="space-y-3 text-sm">
                        <div className="flex items-center justify-center gap-2 text-gray-400">
                            <Shield className="w-4 h-4 text-green-400" />
                            <span>Official Meta Business API</span>
                        </div>
                        <div className="flex items-center justify-center gap-2 text-gray-400">
                            <Zap className="w-4 h-4 text-blue-400" />
                            <span>Real-time AI synchronization</span>
                        </div>
                    </div>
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

export default ConnectWhatsApp
