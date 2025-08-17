import { gql } from '@apollo/client'

export const CREATE_CHAT = gql`
  mutation CreateChat($title: String!) {
    insert_chats_one(object: { title: $title }) {
      id
      title
      created_at
    }
  }
`

export const SEND_MESSAGE = gql`
  mutation SendMessage($chatId: uuid!, $content: String!, $sender: String!) {
    insert_messages_one(object: { chat_id: $chatId, content: $content, sender: $sender }) {
      id
      content
      user_id
      sender
      created_at
    }
  }
`

export const SEND_MESSAGE_ACTION = gql`
  mutation SendMessageAction($chatId: uuid!, $content: String!) {
    sendMessage(chat_id: $chatId, content: $content) {
      message {
        id
        chat_id
        user_id
        role
        content
        created_at
      }
      assistant_reply
    }
  }
`