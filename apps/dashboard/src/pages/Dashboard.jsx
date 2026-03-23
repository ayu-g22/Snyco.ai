import { useState } from 'react'
import EmailList from '../components/EmailList'
import EmailPreview from '../components/EmailPreview'

const Dashboard = () => {
  const [selectedEmail, setSelectedEmail] = useState(null)

  return (
    <div className="flex h-full w-full bg-transparent">
      <div className="flex-1 flex overflow-hidden">
        <EmailList onSelectEmail={setSelectedEmail} selectedEmail={selectedEmail} />
        <EmailPreview email={selectedEmail} />
      </div>
    </div>
  )
}

export default Dashboard
