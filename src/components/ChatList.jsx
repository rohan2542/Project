import { useQuery, useMutation } from '@apollo/client'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { GET_CHATS } from '../graphql/queries'
import { CREATE_CHAT } from '../graphql/mutations'

export default function ChatList() {
  const [newChatTitle, setNewChatTitle] = useState('')
  const [showNewChatForm, setShowNewChatForm] = useState(false)

  const { data, loading, error } = useQuery(GET_CHATS)
  const [createChat, { loading: creating }] = useMutation(CREATE_CHAT, {
    refetchQueries: [{ query: GET_CHATS }]
  })

  const handleCreateChat = async (e) => {
    e.preventDefault()
    if (!newChatTitle.trim()) return

    try {
      await createChat({
        variables: { title: newChatTitle }
      })
      setNewChatTitle('')
      setShowNewChatForm(false)
    } catch (error) {
      console.error('Error creating chat:', error)
    }
  }

  if (loading) {
    return (
      <div className="d-flex align-items-center justify-content-center" style={{height: '400px'}}>
        <div className="text-center">
          <div className="spinner-custom mx-auto mb-3"></div>
          <p className="text-muted">Loading your chats...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger text-center">
          <i className="bi bi-exclamation-triangle-fill me-2"></i>
          Error loading chats: {error.message}
        </div>
      </div>
    )
  }

  const chats = data?.chats || []

  return (
    <div className="container">
      <div className="row">
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h2 className="mb-1">
                <i className="bi bi-chat-left-text-fill me-2 text-primary"></i>
                Your Conversations
              </h2>
              <p className="text-muted mb-0">Manage and continue your chat conversations</p>
            </div>
            <button
              onClick={() => setShowNewChatForm(true)}
              className="btn btn-gradient-primary d-flex align-items-center"
            >
              <i className="bi bi-plus-circle-fill me-2"></i>
              New Chat
            </button>
          </div>

          {showNewChatForm && (
            <div className="card mb-4">
              <div className="card-header">
                <h5 className="mb-0">
                  <i className="bi bi-chat-plus-fill me-2"></i>
                  Create New Chat
                </h5>
              </div>
              <div className="card-body">
                <form onSubmit={handleCreateChat}>
                  <div className="mb-3">
                    <label htmlFor="title" className="form-label fw-semibold">
                      Chat Title
                    </label>
                    <input
                      type="text"
                      id="title"
                      className="form-control"
                      value={newChatTitle}
                      onChange={(e) => setNewChatTitle(e.target.value)}
                      placeholder="Enter a descriptive title for your chat..."
                      required
                    />
                  </div>
                  <div className="d-flex gap-2">
                    <button
                      type="submit"
                      disabled={creating}
                      className="btn btn-gradient-primary"
                    >
                      {creating ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2"></span>
                          Creating...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-check-circle-fill me-2"></i>
                          Create Chat
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowNewChatForm(false)
                        setNewChatTitle('')
                      }}
                      className="btn btn-outline-secondary"
                    >
                      <i className="bi bi-x-circle me-2"></i>
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {chats.length === 0 ? (
            <div className="text-center py-5">
              <div className="mb-4">
                <i className="bi bi-chat-square-dots display-1 text-muted"></i>
              </div>
              <h4 className="text-muted mb-3">No conversations yet</h4>
              <p className="text-muted mb-4">Start your first chat conversation to get going!</p>
              <button
                onClick={() => setShowNewChatForm(true)}
                className="btn btn-gradient-primary btn-lg"
              >
                <i className="bi bi-plus-circle-fill me-2"></i>
                Create Your First Chat
              </button>
            </div>
          ) : (
            <div className="row">
              {chats.map((chat) => (
                <div key={chat.id} className="col-md-6 col-lg-4 mb-3">
                  <Link
                    to={`/chat/${chat.id}`}
                    className="text-decoration-none"
                  >
                    <div className="card chat-list-item h-100">
                      <div className="card-body">
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <h5 className="card-title mb-0 text-truncate">
                            <i className="bi bi-chat-fill me-2"></i>
                            {chat.title}
                          </h5>
                          <small className="text-muted">
                            {new Date(chat.created_at).toLocaleDateString()}
                          </small>
                        </div>
                        <div className="d-flex align-items-center text-muted">
                          <i className="bi bi-chat-left-dots me-2"></i>
                          <small>
                            {chat.messages_aggregate.aggregate.count} messages
                          </small>
                        </div>
                        <div className="mt-3">
                          <span className="badge bg-light text-dark">
                            <i className="bi bi-arrow-right-circle me-1"></i>
                            Click to open
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}