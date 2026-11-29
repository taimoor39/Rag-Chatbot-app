import React, { useState, useEffect, useRef, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import ChatArea from './components/ChatArea';
import LoginScreen from './components/LoginScreen';
import { API } from './services/api';
import { auth, onAuthStateChanged, logout } from './services/firebase';

export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [messages, setMessages] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [health, setHealth] = useState({
    valkey_connected: false,
    qdrant_connected: false,
    status: 'checking',
  });
  const [indexing, setIndexing] = useState({
    active: false,
    title: '',
    progress: 0,
    isError: false,
  });

  const pollingRef = useRef(null);

  // 1. Subscribe to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // 1. Fetch Backend Health
  const checkHealth = useCallback(async () => {
    try {
      const data = await API.checkHealth();
      setHealth({
        valkey_connected: !!data.valkey_connected,
        qdrant_connected: !!data.qdrant_connected,
        status: data.status || 'healthy',
      });
    } catch (err) {
      setHealth({
        valkey_connected: false,
        qdrant_connected: false,
        status: 'offline',
      });
    }
  }, []);

  // 2. Fetch Document List from Qdrant
  const loadDocuments = useCallback(async () => {
    try {
      const data = await API.listDocuments();
      setDocuments(data.documents || []);
    } catch (err) {
      console.error('Failed to load documents:', err);
    }
  }, []);

  useEffect(() => {
    checkHealth();
    loadDocuments();

    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, [checkHealth, loadDocuments]);

  // 3. Document Upload & Valkey Queue Polling
  const handleUpload = async (file) => {
    try {
      setIndexing({
        active: true,
        title: `Uploading: ${file.name}`,
        progress: 10,
        isError: false,
      });

      const res = await API.uploadDocument(file);
      startPollingTask(res.task_id, file.name);
    } catch (err) {
      alert('Upload error: ' + err.message);
      setIndexing({ active: false, title: '', progress: 0, isError: false });
    }
  };

  const startPollingTask = (taskId, filename) => {
    if (pollingRef.current) clearInterval(pollingRef.current);

    pollingRef.current = setInterval(async () => {
      try {
        const task = await API.getTaskStatus(taskId);
        const progress = task.progress || 15;

        switch (task.status) {
          case 'QUEUED':
            setIndexing({ active: true, title: 'Queued in Valkey...', progress, isError: false });
            break;
          case 'PARSING':
            setIndexing({ active: true, title: 'Parsing PDF pages...', progress, isError: false });
            break;
          case 'EMBEDDING':
            setIndexing({ active: true, title: 'Generating OpenAI Embeddings...', progress, isError: false });
            break;
          case 'INDEXING':
            setIndexing({ active: true, title: 'Indexing vectors into Qdrant...', progress, isError: false });
            break;
          case 'COMPLETED':
            clearInterval(pollingRef.current);
            setIndexing({
              active: true,
              title: `Completed! (${task.total_chunks} chunks)`,
              progress: 100,
              isError: false,
            });
            setTimeout(() => {
              setIndexing({ active: false, title: '', progress: 0, isError: false });
              loadDocuments();
            }, 2500);
            break;
          case 'FAILED':
            clearInterval(pollingRef.current);
            setIndexing({
              active: true,
              title: `Failed: ${task.error || 'Unknown error'}`,
              progress: 100,
              isError: true,
            });
            setTimeout(() => {
              setIndexing({ active: false, title: '', progress: 0, isError: false });
            }, 5000);
            break;
          default:
            break;
        }
      } catch (err) {
        console.error('Polling error:', err);
      }
    }, 1500);
  };

  // 4. Delete Document
  const handleDeleteDoc = async (docId) => {
    try {
      await API.deleteDocument(docId);
      await loadDocuments();
    } catch (err) {
      alert('Failed to delete document: ' + err.message);
    }
  };

  // 5. New Conversation
  const handleNewChat = () => {
    setMessages([]);
  };

  // 6. Send Message with Real-Time SSE Token Streaming
  const handleSendMessage = async (text) => {
    if (!text || isGenerating) return;

    const userMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
    };

    const assistantMsgId = `bot-${Date.now()}`;
    const assistantMessage = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      sources: [],
      isStreaming: true,
    };

    // Update conversation state
    setMessages((prev) => [...prev, userMessage, assistantMessage]);
    setIsGenerating(true);

    const historyForApi = messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));
    historyForApi.push({ role: 'user', content: text });

    await API.streamChat({
      message: text,
      conversationHistory: historyForApi,
      onSources: (sources) => {
        setMessages((prev) =>
          prev.map((msg) => (msg.id === assistantMsgId ? { ...msg, sources } : msg))
        );
      },
      onToken: (token) => {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMsgId
              ? { ...msg, content: msg.content + token }
              : msg
          )
        );
      },
      onDone: () => {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMsgId ? { ...msg, isStreaming: false } : msg
          )
        );
        setIsGenerating(false);
      },
      onError: (err) => {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMsgId
              ? {
                  ...msg,
                  content: msg.content + `\n\n*[Error: ${err.message}]*`,
                  isStreaming: false,
                }
              : msg
          )
        );
        setIsGenerating(false);
      },
    });
  };

  if (authLoading) {
    return (
      <div className="auth-loading-overlay">
        <span className="spinner-auth" style={{ width: 32, height: 32, borderTopColor: '#10a37f' }}></span>
        <span>Initializing Chatbot-1122...</span>
      </div>
    );
  }

  if (!user) {
    return <LoginScreen />;
  }

  return (
    <div className="app-container">
      <Sidebar
        documents={documents}
        indexing={indexing}
        health={health}
        user={user}
        onNewChat={handleNewChat}
        onUpload={handleUpload}
        onDeleteDoc={handleDeleteDoc}
        onLogout={logout}
      />

      <ChatArea
        messages={messages}
        isGenerating={isGenerating}
        onSendMessage={handleSendMessage}
        onAttachClick={() => {
          const dropzone = document.querySelector('.dropzone');
          if (dropzone) dropzone.click();
        }}
      />
    </div>
  );
}
