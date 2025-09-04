import { Mistral } from '@mistralai/mistralai';
import { conversationRepository } from '../repositories/conversation.repository';

const client = new Mistral({ apiKey: process.env.MISTRAL_API_KEY });

type ChatResponse = {
   id: string;
   message: string;
};

export const chatService = {
   async sendMessage(
      prompt: string,
      conversationId: string
   ): Promise<ChatResponse> {
      if (!conversationRepository.hasConversation(conversationId)) {
         conversationRepository.setConversation(
            conversationId,
            'system',
            'You are a helpful assistant.'
         );
      }

      const history = conversationRepository.getConversation(conversationId)!;
      history.push({ role: 'user', content: prompt });

      const response = await client.chat.complete({
         model: 'mistral-large-latest',
         temperature: 0.2,
         maxTokens: 100,
         stop: ['\n', '.'],
         messages: history,
      });

      const respMessage = response.choices[0]?.message.content as string;

      history.push({ role: 'assistant', content: respMessage });

      return { id: response.id, message: respMessage };
   },
};
