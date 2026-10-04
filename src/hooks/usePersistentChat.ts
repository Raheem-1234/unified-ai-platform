import { useCallback, useEffect, useState } from 'react';
import { services } from '@/lib/api';
import { getApiErrorMessage } from '@/lib/api/client';
import type { ChatMessage, Conversation, Model } from '@/types';

const DEVELOPMENT_ASSISTANT_REPLY =
  'Development mode is active. Your message has been saved to this conversation; real model execution will be connected in a later phase.';

const toChatMessage = (message: { id: string; role: ChatMessage['role']; content: string; createdAt: string }): ChatMessage => ({
  id: message.id,
  role: message.role,
  content: message.content,
  timestamp: message.createdAt,
});

export function usePersistentChat() {
  const [models, setModels] = useState<Model[]>([]);
  const [selectedModelId, setSelectedModelId] = useState('');
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState('');

  const selectedModel = models.find((model) => model.id === selectedModelId) ?? models[0] ?? null;

  const loadMessages = useCallback(async (conversationId: string) => {
    setError('');
    try {
      const result = await services.conversations.listMessages(conversationId);
      setMessages(result.map(toChatMessage));
    } catch (requestError) {
      setMessages([]);
      setError(getApiErrorMessage(requestError, 'Unable to load this conversation.'));
    }
  }, []);

  const selectConversation = useCallback(async (conversationId: string) => {
    setActiveConversationId(conversationId);
    await loadMessages(conversationId);
  }, [loadMessages]);

  const refreshConversations = useCallback(async () => {
    const result = await services.conversations.listConversations();
    setConversations(result);
    return result;
  }, []);

  useEffect(() => {
    let active = true;
    async function initialize() {
      setIsLoading(true);
      setError('');
      try {
        const [modelResult, conversationResult] = await Promise.all([
          services.models.getModelsByTask('text'),
          services.conversations.listConversations(),
        ]);
        if (!active) return;
        setModels(modelResult);
        setSelectedModelId(modelResult[0]?.id ?? '');
        setConversations(conversationResult);
        if (conversationResult[0]) {
          setActiveConversationId(conversationResult[0].id);
          const result = await services.conversations.listMessages(conversationResult[0].id);
          if (active) setMessages(result.map(toChatMessage));
        }
      } catch (requestError) {
        if (active) setError(getApiErrorMessage(requestError, 'Unable to load chat data.'));
      } finally {
        if (active) setIsLoading(false);
      }
    }
    void initialize();
    return () => { active = false; };
  }, []);

  const createConversation = useCallback(async () => {
    setError('');
    try {
      const conversation = await services.conversations.createConversation(
        selectedModel ? { modelId: selectedModel.id } : {},
      );
      setConversations((items) => [conversation, ...items]);
      setActiveConversationId(conversation.id);
      setMessages([]);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Unable to create a conversation.'));
    }
  }, [selectedModel]);

  const deleteConversation = useCallback(async () => {
    if (!activeConversationId) return;
    setError('');
    try {
      await services.conversations.deleteConversation(activeConversationId);
      const remaining = conversations.filter((conversation) => conversation.id !== activeConversationId);
      setConversations(remaining);
      setActiveConversationId(remaining[0]?.id ?? null);
      if (remaining[0]) await loadMessages(remaining[0].id);
      else setMessages([]);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Unable to delete this conversation.'));
    }
  }, [activeConversationId, conversations, loadMessages]);

  const sendMessage = useCallback(async (content: string) => {
    if (!selectedModel || isSending) return;
    setIsSending(true);
    setError('');
    try {
      let conversationId = activeConversationId;
      if (!conversationId) {
        const conversation = await services.conversations.createConversation({ modelId: selectedModel.id });
        conversationId = conversation.id;
        setActiveConversationId(conversation.id);
        setConversations((items) => [conversation, ...items]);
      }

      const userMessage = await services.conversations.createMessage(conversationId, {
        role: 'user', content, modelId: selectedModel.id,
      });
      setMessages((items) => [...items, toChatMessage(userMessage)]);

      const assistantMessage = await services.conversations.createMessage(conversationId, {
        role: 'assistant', content: DEVELOPMENT_ASSISTANT_REPLY, modelId: selectedModel.id,
        metadata: { source: 'development_mock_response' },
      });
      setMessages((items) => [...items, toChatMessage(assistantMessage)]);

      const title = content.slice(0, 80);
      const updated = await services.conversations.updateConversation(conversationId, { title });
      setConversations((items) => [updated, ...items.filter((item) => item.id !== updated.id)]);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Unable to save your message.'));
    } finally {
      setIsSending(false);
    }
  }, [activeConversationId, isSending, selectedModel]);

  return {
    models, selectedModel, selectedModelId, setSelectedModelId,
    conversations, activeConversationId, messages, isLoading, isSending, error,
    selectConversation, createConversation, deleteConversation, sendMessage, refreshConversations,
  };
}
