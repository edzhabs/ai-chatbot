interface IMessage {
   role: 'system' | 'user' | 'assistant';
   content: string;
}

const conversations = new Map<string, IMessage[]>();

export const conversationRepository = {
   getConversation(conversationId: string) {
      return conversations.get(conversationId);
   },
   hasConversation(conversationId: string) {
      return conversations.has(conversationId);
   },
   setConversation(
      conversationId: string,
      role: 'system' | 'user' | 'assistant',
      content: string
   ) {
      conversations.set(conversationId, [{ role, content }]);
   },
};
