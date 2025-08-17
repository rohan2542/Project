# React Chatbot App with Nhost Auth and Hasura GraphQL

A modern React chatbot application with real-time messaging, authentication, and GraphQL subscriptions.

## Features

- 🔐 **Authentication**: Email sign-up/sign-in with Nhost Auth
- 💬 **Real-time Chat**: Live messaging with GraphQL subscriptions
- 🤖 **Chatbot Integration**: Automatic responses via Hasura actions and n8n webhooks
- 🎨 **Modern UI**: Responsive design with TailwindCSS
- 🔒 **Protected Routes**: Authentication-based access control
- ⚡ **Apollo Client**: Complete GraphQL integration

## Setup

1. **Environment Configuration**
   
   Copy `.env.example` to `.env` and update with your values:
   ```bash
   cp .env.example .env
   ```
   
   Update the following variables:
   - `REACT_APP_NHOST_SUBDOMAIN`: Your Nhost subdomain
   - `REACT_APP_NHOST_REGION`: Your Nhost region
   - `REACT_APP_HASURA_GRAPHQL_URL`: Your Hasura GraphQL endpoint
   - `REACT_APP_HASURA_GRAPHQL_WS_URL`: Your Hasura WebSocket endpoint

2. **Database Schema**
   
   Ensure your Hasura instance has these tables:
   
   ```sql
   -- Chats table
   CREATE TABLE chats (
     id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
     user_id uuid REFERENCES auth.users(id),
     title text NOT NULL,
     created_at timestamptz DEFAULT now()
   );
   
   -- Messages table
   CREATE TABLE messages (
     id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
     chat_id uuid REFERENCES chats(id),
     user_id uuid REFERENCES auth.users(id),
     content text NOT NULL,
    sender text NOT NULL CHECK (sender IN ('user', 'bot')),
     created_at timestamptz DEFAULT now()
   );
   ```

3. **Permissions**
   
   Set up permissions in Hasura Console:
   
   **For the `chats` table:**
   - Go to Data → chats → Permissions
   - For the `user` role, set up insert permissions:
     - In "Column presets", set `user_id` to `X-Hasura-User-Id` (from session variable)
     - This automatically populates user_id when creating chats
   - Set select permissions: `{"user_id": {"_eq": "X-Hasura-User-Id"}}`
   - Set update/delete permissions: `{"user_id": {"_eq": "X-Hasura-User-Id"}}`
   
   **For the `messages` table:**
   - Set up similar permissions ensuring users can only access messages from their chats
   - In insert permissions, set column presets for `user_id` to `X-Hasura-User-Id`

4. **Hasura Action**
   
   Create a `sendMessage` action that triggers your n8n webhook for chatbot responses.

## Development

```bash
npm install
npm run dev
```

## Pages

- `/login` - Email login form
- `/signup` - Email registration form
- `/chats` - Chat list with creation option
- `/chat/:id` - Individual chat view with real-time messaging

## Tech Stack

- **Frontend**: React, Apollo Client, TailwindCSS
- **Authentication**: Nhost Auth
- **Backend**: Hasura GraphQL
- **Real-time**: GraphQL Subscriptions
- **Routing**: React Router

## Architecture

The app uses a modern React architecture with:
- Component-based design
- GraphQL for all backend communication
- Real-time subscriptions for live updates
- Protected routes with authentication
- Responsive mobile-first design