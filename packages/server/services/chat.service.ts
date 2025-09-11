import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import { conversationRepository } from '../repositories/conversation.repository';
import template from '../prompts/chatbot.txt';

const client = new GoogleGenAI({});

const parkInfo = fs.readFileSync(
   path.join(__dirname, '..', 'prompts', 'WonderWorld.md'),
   'utf-8'
);
const instructions = template.replace('{{parkInfo}}', parkInfo);

type ChatResponse = {
   id: string;
   message: string;
};

export const chatService = {
   async sendMessage(
      prompt: string,
      conversationId: string
   ): Promise<ChatResponse> {
      let currentConversationId = conversationId;

      if (!currentConversationId) {
         currentConversationId = crypto.randomUUID();
         conversationRepository.setConversation(currentConversationId, [
            { role: 'user', parts: [{ text: instructions }] },
         ]);
      }

      const history =
         conversationRepository.getConversation(currentConversationId) || [];

      history.push({ role: 'user', parts: [{ text: prompt }] });

      const contents = [
         { role: 'user', parts: [{ text: instructions }] },
         ...history,
         { role: 'user', parts: [{ text: prompt }] },
      ];

      try {
         const response = await client.models.generateContent({
            model: 'gemini-2.5-flash-lite',
            contents,
            config: {
               temperature: 0.2,
            },
         });

         const candidate = response.candidates?.[0];
         let respMessage = '';

         if (response.text) {
            respMessage = response.text!;
         } else if (candidate && candidate.content?.parts?.[0]?.text) {
            respMessage = candidate.content.parts[0].text;
         }

         history.push({ role: 'model', parts: [{ text: respMessage }] });
         conversationRepository.setConversation(currentConversationId, history);

         return { id: currentConversationId, message: respMessage };
      } catch (error) {
         console.error('Error generating content:', error);
         return {
            id: currentConversationId,
            message: 'I am sorry, but something went wrong. Please try again.',
         };
      }
   },
};
