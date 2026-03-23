import { CheckCircle } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'

const OutlookSuccess = () => {
    const [isVisible, setIsVisible] = useState(false)
    const navigate = useNavigate()
    const location = useLocation()

    useEffect(() => {
        setIsVisible(true)

        // Parse tokens from URL
        const queryParams = new URLSearchParams(location.search)
        const accessToken = queryParams.get('access_token')
        const refreshToken = queryParams.get('refresh_token')

        if (accessToken && accessToken !== 'undefined' && accessToken !== 'null') {
            localStorage.setItem('outlook_access_token', accessToken)
            if (refreshToken && refreshToken !== 'undefined' && refreshToken !== 'null') {
                localStorage.setItem('outlook_refresh_token', refreshToken)
            }
            localStorage.setItem('outlook_user_email', 'Connected Account')
        }

        const timer = setTimeout(() => {
            navigate('/dashboard?provider=outlook')
        }, 3000)

        return () => clearTimeout(timer)
    }, [navigate, location])

    return (
        <div className="min-h-screen flex items-center justify-center bg-black">
            <div className="text-center">
                <div className={`transition-all duration-700 transform ${isVisible ? 'scale-100 opacity-100' : 'scale-75 opacity-0'
                    }`}>
                    <div className="w-20 h-20 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
                        <CheckCircle className="w-12 h-12 text-white" />
                    </div>

                    <h1 className="text-2xl font-semibold text-white mb-3">
                        Outlook Connected Successfully!
                    </h1>

                    <p className="text-gray-400">
                        Redirecting to your dashboard...
                    </p>
                </div>
            </div>
        </div>
    )
}

export default OutlookSuccess
