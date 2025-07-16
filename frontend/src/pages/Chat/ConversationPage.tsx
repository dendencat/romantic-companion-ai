import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppSelector } from '../../store';
import { selectConversations } from '../../store/slices/chatSlice';
import { MessageArea } from '../../components/Chat/MessageArea';
import { EmptyState } from '../../components/Common/EmptyState';
import { LoadingScreen } from '../../components/Common/LoadingScreen';

const ConversationPage: React.FC = () => {
  const { conversationId } = useParams<{ conversationId: string }>();
  const navigate = useNavigate();
  const conversations = useAppSelector(selectConversations);
  
  const conversation = conversations.find(c => c.id === conversationId);

  useEffect(() => {
    if (!conversationId) {
      navigate('/chat');
    }
  }, [conversationId, navigate]);

  if (!conversationId) {
    return <LoadingScreen message="Loading conversation..." />;
  }

  if (!conversation) {
    return (
      <EmptyState
        title="Conversation Not Found"
        subtitle="This conversation may have been deleted or moved"
        action={
          <button onClick={() => navigate('/chat')}>
            Back to Conversations
          </button>
        }
      />
    );
  }

  return (
    <MessageArea
      conversationId={conversationId}
      onBack={() => navigate('/chat')}
    />
  );
};

export default ConversationPage;