import { ApolloClient, InMemoryCache, createHttpLink, split } from '@apollo/client'
import { setContext } from '@apollo/client/link/context'
import { GraphQLWsLink } from '@apollo/client/link/subscriptions'
import { createClient } from 'graphql-ws'
import { getMainDefinition } from '@apollo/client/utilities'
import { nhost } from './nhost'

const httpLink = createHttpLink({
  uri: 'https://gghcwuadpxrnsmrhbsdz.hasura.ap-south-1.nhost.run/v1/graphql'
})

// Create WebSocket link with dynamic token retrieval
const wsLink = new GraphQLWsLink(createClient({
  url: 'wss://gghcwuadpxrnsmrhbsdz.hasura.ap-south-1.nhost.run/v1/graphql',
  connectionParams: () => {
    const token = nhost.auth.getAccessToken()
    return {
      headers: {
        Authorization: token ? `Bearer ${token}` : ''
      }
    }
  },
  // Reconnect when token changes
  shouldRetry: () => true
}))

// Auth link that adds the token to HTTP requests
const authLink = setContext((_, { headers }) => {
  const token = nhost.auth.getAccessToken()
  
  return {
    headers: {
      ...headers,
      authorization: token ? `Bearer ${token}` : ''
    }
  }
})

// Split link to route subscriptions to WebSocket and queries/mutations to HTTP
const splitLink = split(
  ({ query }) => {
    const definition = getMainDefinition(query)
    return (
      definition.kind === 'OperationDefinition' &&
      definition.operation === 'subscription'
    )
  },
  wsLink,
  authLink.concat(httpLink)
)

export const apolloClient = new ApolloClient({
  link: splitLink,
  cache: new InMemoryCache(),
  defaultOptions: {
    watchQuery: {
      errorPolicy: 'all'
    },
    query: {
      errorPolicy: 'all'
    }
  }
})

// Function to reset Apollo cache when user logs out
export const resetApolloCache = () => {
  apolloClient.clearStore()
}