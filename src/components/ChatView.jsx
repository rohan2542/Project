import { useQuery, useMutation, useSubscription } from '@apollo/client'
import { useState, useRef, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useUserData } from '@nhost/react'
import { GET_CHAT_MESSAGES } from '../graphql/queries'
import { SEND_MESSAGE, SEND_MESSAGE_ACTION } from '../graphql/mutations'
import { MESSAGES_SUBSCRIPTION } from '../graphql/subscriptions'

export default function ChatView() {
  const { id: chatId } = useParams()
  const [messageContent, setMessageContent] = useState('')
  const messagesEndRef = useRef(null)
  const user = useUserData()

  const { data: initialData, loading } = useQuery(GET_CHAT_MESSAGES, {
    variables: { chatId }
  })

  const { data: subscriptionData } = useSubscription(MESSAGES_SUBSCRIPTION, {
    variables: { chatId }
  })

  const [sendMessage, { loading: sending }] = useMutation(SEND_MESSAGE)
  const [sendMessageAction] = useMutation(SEND_MESSAGE_ACTION)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [subscriptionData])

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!messageContent.trim() || sending) return

    const content = messageContent.trim()
    setMessageContent('')

    try {
      // Send user message
      await sendMessage({
        variables: {
          chatId,
          content,
          sender: 'user'
        }
      })

      // Trigger chatbot response via Hasura action
      await sendMessageAction({
        variables: {
          chatId,
          content
        }
      })
    } catch (error) {
      console.error('Error sending message:', error)
      setMessageContent(content) // Restore message on error
    }
  }

  if (loading) {
    return (
      <div className="d-flex align-items-center justify-content-center" style={{height: '400px'}}>
        <div className="text-center">
          <div className="spinner-custom mx-auto mb-3"></div>
          <p className="text-muted">Loading chat...</p>
        </div>
      </div>
    )
  }

  const chat = initialData?.chats_by_pk
  const messages = subscriptionData?.messages || initialData?.messages || []

  if (!chat) {
    return (
      <div className="container py-5">
        <div className="text-center">
          <div className="mb-4">
            <i className="bi bi-chat-square-x display-1 text-muted"></i>
          </div>
          <h4 className="text-muted mb-3">Chat not found</h4>
          <p className="text-muted mb-4">The chat you're looking for doesn't exist or has been deleted.</p>
          <Link to="/chats" className="btn btn-gradient-primary">
            <i className="bi bi-arrow-left-circle me-2"></i>
            Back to Chats
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="container-fluid">
      <div className="row justify-content-center">
        <div className="col-12 col-lg-10 col-xl-8">
          <div className="chat-container">
            <div className="chat-header">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <Link 
                    to="/chats" 
                    className="text-white text-decoration-none d-inline-flex align-items-center mb-2"
                  >
                    <i className="bi bi-arrow-left-circle me-2"></i>
                    Back to Chats
                  </Link>
                  <h3 className="mb-0">
                    <i className="bi bi-chat-dots-fill me-2"></i>
                    {chat.title}
                  </h3>
                  <small className="opacity-75">
                    Created {new Date(chat.created_at).toLocaleDateString()}
                  </small>
                </div>
                <div className="text-end">
                  <div className="badge bg-light text-dark">
                    <i className="bi bi-chat-left-text me-1"></i>
                    {messages.length} messages
                  </div>
                </div>
              </div>
            </div>

            <div className="chat-messages">
              {messages.length === 0 ? (
                <div className="text-center py-5">
                  <div className="mb-4">
                    <i className="bi bi-chat-square-quote display-1 text-muted"></i>
                  </div>
                  <h5 className="text-muted mb-3">Start the conversation!</h5>
                  <p className="text-muted">Send your first message to begin chatting with the bot.</p>
                </div>
              ) : (
                messages.map((message) => {
                  const isUser = message.sender === 'user'
                  return (
                    <div key={message.id} className={`message-bubble ${isUser ? 'message-user' : 'message-bot'}`}>
                      <div className="card">
                        <div className="card-body py-2 px-3">
                          <p className="mb-1">{message.content}</p>
                          <div className="message-time text-end">
                            <small>
                              <i className="bi bi-clock me-1"></i>
                              {new Date(message.created_at).toLocaleTimeString()}
                            </small>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="p-3 bg-white border-top">
              <form onSubmit={handleSendMessage}>
                <div className="input-group">
                  <input
                    type="text"
                    className="form-control"
                    value={messageContent}
                    onChange={(e) => setMessageContent(e.target.value)}
                    placeholder="Type your message here..."
                    disabled={sending}
                  />
                  <button
                    type="submit"
                    disabled={sending || !messageContent.trim()}
                    className="btn btn-gradient-primary"
                  >
                    {sending ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        Sending...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-send-fill"></i>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}