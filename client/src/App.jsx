import { useEffect, useMemo, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai/ui";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { authAPI, conversationAPI, getToken } from "./lib/api.js";

import "./App.css";

function AuthScreen({ onAuthenticated }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const updateField = (field, value) => {
    setForm((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => ({ ...previous, [field]: "" }));
  };

  const validateForm = () => {
    const nextErrors = {};
    const cleanEmail = form.email.trim();

    if (mode === "register") {
      const cleanName = form.name.trim();

      if (!cleanName) {
        nextErrors.name = "Name is required";
      } else if (cleanName.length < 2 || cleanName.length > 80) {
        nextErrors.name = "Name must be between 2 and 80 characters";
      }
    }

    if (!cleanEmail) {
      nextErrors.email = "Email is required";
    } else if (
      cleanEmail.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)
    ) {
      nextErrors.email = "Enter a valid email address";
    }

    if (!form.password) {
      nextErrors.password = "Password is required";
    } else if (mode === "register" && form.password.length < 8) {
      nextErrors.password = "Password must be at least 8 characters";
    } else if (new TextEncoder().encode(form.password).length > 72) {
      nextErrors.password = "Password exceeds the 72-byte limit";
    }

    if (mode === "register" && form.password !== form.confirmPassword) {
      nextErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading || !validateForm()) return;

    setLoading(true);

    try {
      const payload = {
        email: form.email.trim().toLowerCase(),
        password: form.password,
      };

      const result =
        mode === "login"
          ? await authAPI.login(payload)
          : await authAPI.register({
              ...payload,
              name: form.name.trim(),
            });

      localStorage.setItem("token", result.data.token);
      onAuthenticated(result.data.user);
    } catch (err) {
      setErrors({ form: err.message || "Authentication failed" });
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setMode((previous) => (previous === "login" ? "register" : "login"));
    setErrors({});
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit} noValidate>
        <div className="brand-mark">L</div>

        <h1>Welcome to Learnix</h1>

        <p className="muted">
          {mode === "login"
            ? "Sign in to continue your conversations."
            : "Create your account and start exploring."}
        </p>

        {mode === "register" && (
          <label>
            Full name
            <input
              type="text"
              autoComplete="name"
              value={form.name}
              onChange={(e) => updateField("name", e.target.value)}
              placeholder="Enter your name"
              maxLength={80}
            />
            {errors.name && <span className="field-error">{errors.name}</span>}
          </label>
        )}

        <label>
          Email address
          <input
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(e) => updateField("email", e.target.value)}
            placeholder="you@example.com"
          />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </label>

        <label>
          Password
          <div className="password-field">
            <input
              type={showPassword ? "text" : "password"}
              autoComplete={
                mode === "login" ? "current-password" : "new-password"
              }
              value={form.password}
              onChange={(e) => updateField("password", e.target.value)}
              placeholder="Enter your password"
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword((previous) => !previous)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          {errors.password && (
            <span className="field-error">{errors.password}</span>
          )}
        </label>

        {mode === "register" && (
          <label>
            Confirm password
            <div className="password-field">
              <input
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                value={form.confirmPassword}
                onChange={(e) => updateField("confirmPassword", e.target.value)}
                placeholder="Confirm your password"
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowConfirmPassword((previous) => !previous)}
                aria-label={
                  showConfirmPassword
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
              >
                {showConfirmPassword ? "Hide" : "Show"}
              </button>
            </div>
            {errors.confirmPassword && (
              <span className="field-error">{errors.confirmPassword}</span>
            )}
          </label>
        )}

        {errors.form && (
          <p className="error-text" role="alert">
            {errors.form}
          </p>
        )}

        <button type="submit" className="primary-button" disabled={loading}>
          {loading
            ? "Please wait..."
            : mode === "login"
              ? "Sign in"
              : "Create account"}
        </button>

        <p className="auth-switch">
          {mode === "login"
            ? "Don't have an account?"
            : "Already have an account?"}

          <button type="button" className="text-button" onClick={switchMode}>
            {mode === "login" ? "Create account" : "Sign in"}
          </button>
        </p>
      </form>
    </main>
  );
}

function ChatPanel({ conversation, token, onConversationUpdated }) {
  const [input, setInput] = useState("");
  const [initialMessages, setInitialMessages] = useState(null);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [historyError, setHistoryError] = useState("");

  useEffect(() => {
    let active = true;

    const loadMessages = async () => {
      setLoadingHistory(true);
      setHistoryError("");
      setInitialMessages(null);

      try {
        const result = await conversationAPI.getMessages(conversation._id);

        if (!active) return;

        const messages = (result.data || []).map((message) => ({
          id: message._id,
          role: message.role,
          parts: [
            {
              type: "text",
              text: message.content,
            },
          ],
        }));

        setInitialMessages(messages);
      } catch (err) {
        if (active) setHistoryError(err.message);
      } finally {
        if (active) setLoadingHistory(false);
      }
    };

    loadMessages();

    return () => {
      active = false;
    };
  }, [conversation._id]);

  if (loadingHistory) {
    return <section className="chat-empty">Loading conversation...</section>;
  }

  if (historyError) {
    return (
      <section className="chat-empty error-text">
        Could not load messages: {historyError}
      </section>
    );
  }

  return (
    <ActiveChat
      key={conversation._id}
      conversation={conversation}
      token={token}
      initialMessages={initialMessages || []}
      input={input}
      setInput={setInput}
      onConversationUpdated={onConversationUpdated}
    />
  );
}

function ActiveChat({
  conversation,
  token,
  initialMessages,
  input,
  setInput,
  onConversationUpdated,
}) {
  //Tracks whether the current response needs a conversation refresh.
  const refreshAfterResponse = useRef(false);

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: `${
          import.meta.env.VITE_API_URL || "http://localhost:3000/api"
        }/conversations/${conversation._id}/messages`,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }),
    [conversation._id, token],
  );

  const { messages, sendMessage, status, error, stop } = useChat({
    id: conversation._id,
    messages: initialMessages,
    transport,
  });

  const isBusy = status === "submitted" || status === "streaming";

  useEffect(() => {
    if (status === "ready" && refreshAfterResponse.current) {
      refreshAfterResponse.current = false;
      onConversationUpdated?.(conversation._id);
    }
  }, [status, conversation._id, onConversationUpdated]);

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!input.trim() || isBusy) return;

    refreshAfterResponse.current = true;

    sendMessage({ text: input.trim() });
    setInput("");
  };

  return (
    <section className="chat-panel">
      <header className="chat-header">
        <div>
          <h2>{conversation.title}</h2>
          <p className="muted">Your private AI conversation</p>
        </div>
        <span className={`status-dot ${isBusy ? "busy" : ""}`}>
          {isBusy ? "Generating" : "Ready"}
        </span>
      </header>

      <div className="messages-area">
        {messages.length === 0 && (
          <div className="welcome-message">
            <div className="brand-mark large">AI</div>
            <h2>What would you like to explore?</h2>
            <p className="muted">
              Ask a question, learn something, or work through an idea.
            </p>
          </div>
        )}

        {messages.map((message) => (
          <article key={message.id} className={`message-row ${message.role}`}>
            <div className="message-avatar">
              {message.role === "user" ? "You" : "AI"}
            </div>

            <div className="message-content">
              <strong>{message.role === "user" ? "You" : "Assistant"}</strong>

              {message.parts?.map((part, index) =>
                part.type === "text" ? (
                  <div
                    key={`${message.id}-${index}`}
                    className="markdown-content"
                  >
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {part.text}
                    </ReactMarkdown>
                  </div>
                ) : null,
              )}
            </div>
          </article>
        ))}

        {isBusy && (
          <p className="muted typing-indicator">Assistant is responding...</p>
        )}

        {error && (
          <div className="error-banner">Response failed: {error.message}</div>
        )}
      </div>

      <div className="composer-container">
        <form className="composer" onSubmit={handleSubmit}>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            placeholder="Message AI Chat..."
            rows={2}
            disabled={isBusy}
          />

          {isBusy ? (
            <button
              type="button"
              className="send-button stop-button"
              onClick={stop}
            >
              Stop
            </button>
          ) : (
            <button
              type="submit"
              className="send-button"
              disabled={!input.trim()}
            >
              Send ↑
            </button>
          )}
        </form>
        <p className="composer-note">
          AI responses may contain mistakes. Verify important information.
        </p>
      </div>
    </section>
  );
}

function ChatApplication({ user, onLogout }) {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // Conversation rename state
  const [editingConversationId, setEditingConversationId] = useState(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [savingRename, setSavingRename] = useState(false);
  const [openMenuConversationId, setOpenMenuConversationId] = useState(null);

  const refreshConversations = async (conversationId) => {
    try {
      const result = await conversationAPI.getAll();

      const items = Array.isArray(result.data)
        ? result.data
        : result.data?.conversations || [];

      setConversations(items);

      setSelectedConversation((previous) => {
        if (!previous || previous._id !== conversationId) {
          return previous;
        }

        return items.find((item) => item._id === conversationId) || previous;
      });
    } catch (err) {
      console.error("Could not refresh conversation title:", err);
    }
  };

  // Start renaming a conversation
  const startRename = (conversation) => {
    setEditingConversationId(conversation._id);
    setEditingTitle(conversation.title);
    setOpenMenuConversationId(null);
    setError("");
  };

  // Cancel renaming
  const cancelRename = () => {
    setEditingConversationId(null);
    setEditingTitle("");
  };

  // Save the new conversation title
  const saveRename = async (conversationId) => {
    const title = editingTitle.trim();

    if (!title) {
      setError("Conversation title cannot be empty.");
      return;
    }

    if (savingRename) return;

    setSavingRename(true);
    setError("");

    try {
      const result = await conversationAPI.rename(conversationId, title);
      const updatedConversation = result.data;

      setConversations((previous) =>
        previous.map((conversation) =>
          conversation._id === conversationId
            ? updatedConversation
            : conversation,
        ),
      );

      setSelectedConversation((previous) =>
        previous?._id === conversationId ? updatedConversation : previous,
      );

      cancelRename();
    } catch (err) {
      setError(err.message || "Could not rename conversation.");
    } finally {
      setSavingRename(false);
    }
  };

  useEffect(() => {
    let active = true;

    conversationAPI
      .getAll()
      .then((result) => {
        if (!active) return;

        const items = Array.isArray(result.data)
          ? result.data
          : result.data?.conversations || [];

        setConversations(items);
        setSelectedConversation(items[0] || null);
      })
      .catch((err) => {
        if (active) {
          setError(err.message);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const createNewConversation = async () => {
    setError("");

    try {
      const result = await conversationAPI.create();
      const conversation = result.data;

      setConversations((previous) => [conversation, ...previous]);

      setSelectedConversation(conversation);
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteSelectedConversation = async (
    conversationToDelete = selectedConversation,
  ) => {
    if (!conversationToDelete) return;

    const confirmed = window.confirm(
      `Delete "${conversationToDelete.title}" and its messages?`,
    );

    if (!confirmed) return;

    try {
      await conversationAPI.delete(conversationToDelete._id);

      const remaining = conversations.filter(
        (item) => item._id !== conversationToDelete._id,
      );

      setConversations(remaining);

      setSelectedConversation((previous) =>
        previous?._id === conversationToDelete._id
          ? remaining[0] || null
          : previous,
      );
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <h1>LearNX AI</h1>
        </div>

        <button className="new-chat-button" onClick={createNewConversation}>
          + New conversation
        </button>

        <div className="conversation-list">
          <p className="sidebar-label">YOUR CONVERSATIONS</p>

          {loading && <p className="muted">Loading...</p>}

          {!loading && conversations.length === 0 && (
            <p className="muted">No conversations yet.</p>
          )}

          {conversations.map((conversation) => (
            <div
              key={conversation._id}
              className={`conversation-item-wrapper ${
                selectedConversation?._id === conversation._id ? "selected" : ""
              }`}
            >
              {editingConversationId === conversation._id ? (
                <form
                  className="conversation-rename-form"
                  onSubmit={(event) => {
                    event.preventDefault();
                    saveRename(conversation._id);
                  }}
                >
                  <input
                    type="text"
                    value={editingTitle}
                    onChange={(event) => setEditingTitle(event.target.value)}
                    maxLength={60}
                    autoFocus
                    disabled={savingRename}
                    onKeyDown={(event) => {
                      if (event.key === "Escape") {
                        cancelRename();
                      }
                    }}
                  />

                  <div className="rename-actions">
                    <button
                      type="submit"
                      disabled={savingRename || !editingTitle.trim()}
                    >
                      {savingRename ? "Saving..." : "Save"}
                    </button>

                    <button
                      type="button"
                      onClick={cancelRename}
                      disabled={savingRename}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <button
                    type="button"
                    className="conversation-select-button"
                    onClick={() => setSelectedConversation(conversation)}
                  >
                    <span className="conversation-title">
                      {conversation.title}
                    </span>
                  </button>

                  <button
                    type="button"
                    className="conversation-menu-button"
                    aria-label={`Options for ${conversation.title}`}
                    aria-expanded={openMenuConversationId === conversation._id}
                    onClick={() =>
                      setOpenMenuConversationId((previous) =>
                        previous === conversation._id ? null : conversation._id,
                      )
                    }
                  >
                    ⋯
                  </button>

                  {openMenuConversationId === conversation._id && (
                    <div className="conversation-menu">
                      <button
                        type="button"
                        onClick={() => startRename(conversation)}
                      >
                        Rename
                      </button>

                      <button
                        type="button"
                        className="menu-delete-button"
                        onClick={() => {
                          setOpenMenuConversationId(null);
                          deleteSelectedConversation(conversation);

                          if (selectedConversation?._id === conversation._id) {
                            deleteSelectedConversation();
                          } else {
                            setSelectedConversation(conversation);
                            window.setTimeout(() => {
                              deleteSelectedConversation();
                            }, 0);
                          }
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          ))}
        </div>

        <div className="sidebar-footer">
          <div className="user-details">
            <div className="user-avatar">
              {user.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <div>
              <strong>{user.name}</strong>
              <p className="muted">{user.email}</p>
            </div>
          </div>

          <button className="logout-button" onClick={onLogout}>
            Sign out
          </button>
        </div>
      </aside>

      <div className="main-content">
        {error && <div className="error-banner">{error}</div>}

        {selectedConversation ? (
          <>
            <div className="conversation-actions">
              <button
                className="delete-button"
                onClick={deleteSelectedConversation}
              >
                Delete conversation
              </button>
            </div>

            <ChatPanel
              conversation={selectedConversation}
              token={getToken()}
              onConversationUpdated={refreshConversations}
            />
          </>
        ) : (
          <div className="chat-empty">
            <div className="brand-mark large">AI</div>
            <h2>Start a conversation</h2>
            <p className="muted">
              Create a new conversation to start chatting.
            </p>
            <button
              className="primary-button empty-action"
              onClick={createNewConversation}
            >
              New conversation
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    let active = true;

    const verifySession = async () => {
      if (!getToken()) {
        setCheckingAuth(false);
        return;
      }

      try {
        const result = await authAPI.me();
        if (active) setUser(result.data.user);
      } catch {
        localStorage.removeItem("token");
      } finally {
        if (active) setCheckingAuth(false);
      }
    };

    verifySession();

    return () => {
      active = false;
    };
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  if (checkingAuth) {
    return <main className="auth-page">Checking session...</main>;
  }

  return user ? (
    <ChatApplication user={user} onLogout={logout} />
  ) : (
    <AuthScreen onAuthenticated={setUser} />
  );
}

export default App;
