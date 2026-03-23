import { CheckCircle } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const GmailSuccess = () => {
  const [isVisible, setIsVisible] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    setIsVisible(true)
    const timer = setTimeout(() => {
      navigate('/dashboard?provider=gmail')
    }, 3000)
    return () => clearTimeout(timer)
  }, [navigate])

  return (
    <div className="min-h-screen flex items-center justify-center bg-black">
      <div className="text-center">
        <div className={`transition-all duration-700 transform ${
          isVisible ? 'scale-100 opacity-100' : 'scale-75 opacity-0'
        }`}>
          <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
            <CheckCircle className="w-12 h-12 text-white" />
          </div>

          <h1 className="text-2xl font-semibold text-white mb-3">
            Gmail Connected Successfully!
          </h1>

          <p className="text-gray-400">
            Redirecting to your dashboard...
          </p>
        </div>
      </div>
    </div>
  )
}

export default GmailSuccess
