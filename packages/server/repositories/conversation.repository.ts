interface IMessage {
   role: 'user' | 'model';
   parts: { text: string }[];
}

const conversations = new Map<string, IMessage[]>();

export const conversationRepository = {
   getConversation(conversationId: string): IMessage[] | undefined {
      return conversations.get(conversationId);
   },
   hasConversation(conversationId: string): boolean {
      return conversations.has(conversationId);
   },
   setConversation(conversationId: string, conversation: IMessage[]): void {
      conversations.set(conversationId, conversation);
   },
};
