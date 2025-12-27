import React, { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import moment from 'moment'
import { useAuth, useUser } from '@clerk/clerk-react'
import api from '../api/axios'
import toast from 'react-hot-toast'

const RecentMessage = () => {
    const [messages, setMessages] = useState([])
    const { user, isLoaded } = useUser()
    const { getToken } = useAuth()

    const fetchRecentMessages = useCallback(async () => {
        if (!user) return

        try {
            const token = await getToken()
            const { data } = await api.get('/api/message/recent-messages', {
                headers: { Authorization: `Bearer ${token}` }
            })

            if (data.success) {
                // Group messages by conversation (the other user)
                const conversationMap = {}

                data.messages.forEach((message) => {
                    const isMe = message.from_user_id._id === user.id
                    const otherUser = isMe ? message.to_user_id : message.from_user_id
                    const otherUserId = otherUser._id

                    // We want the latest message. Since data.messages is sorted by desc date
                    // we only take the first occurrence we find for each otherUserId
                    if (!conversationMap[otherUserId]) {
                        conversationMap[otherUserId] = {
                            ...message,
                            otherUser // attach the relevant user object for display
                        }
                    }
                })

                const sortedConversations = Object.values(conversationMap)
                setMessages(sortedConversations)
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            console.error(error)
            toast.error(error?.response?.data?.message || 'Failed to fetch messages')
        }
    }, [user, getToken])

    useEffect(() => {
        if (isLoaded && user) {
            fetchRecentMessages()
            const interval = setInterval(fetchRecentMessages, 10000) // Poll every 10s
            return () => clearInterval(interval)
        }
    }, [isLoaded, user, fetchRecentMessages])

    if (!messages.length) return null

    return (
        <div className="bg-white max-w-xs mt-4 min-h-20 rounded-md shadow text-xs text-slate-800 p-3">
            <h3 className="font-semibold text-slate-800 mb-4">Recent Messages</h3>
            <div className="flex flex-col max-h-56 overflow-y-scroll no-scrollbar">
                {messages.map((msg, index) => (
                    <Link
                        to={`/messages/${msg.otherUser._id}`}
                        key={index}
                        className="flex items-start gap-2 py-2 hover:bg-slate-50 transition-colors border-b border-gray-50 last:border-0"
                    >
                        <img
                            src={msg.otherUser.profile_picture}
                            alt={msg.otherUser.full_name}
                            className="w-8 h-8 rounded-full object-cover bg-gray-200"
                        />
                        <div className="w-full">
                            <div className="flex justify-between items-center">
                                <p className="font-medium truncate max-w-[120px]">{msg.otherUser.full_name}</p>
                                <p className="text-[10px] text-slate-400 whitespace-nowrap">
                                    {moment(msg.createdAt).fromNow(true)}
                                </p>
                            </div>
                            <div className="flex justify-between items-center mt-0.5">
                                <p className="text-gray-500 truncate max-w-[140px]">
                                    {msg.message_type === 'image' ? '📷 Image' : msg.text}
                                </p>
                                {!msg.seen && msg.to_user_id === user.id && (
                                    <span className="bg-indigo-500 text-white w-2 h-2 rounded-full"></span>
                                )}
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    )
}

export default RecentMessage
