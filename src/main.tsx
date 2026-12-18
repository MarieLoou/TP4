import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { App } from './app/App.tsx'
import { createQueryClient } from './app/query-client.ts'
import { createAppRouter } from './app/router.tsx'

const queryClient = createQueryClient()
const router = createAppRouter(queryClient)

function getRoot()
{
  const root = document.getElementById('root');

  if(!root){
    throw Error("Root not found")
  }

  return root
}

createRoot(getRoot()).render(
  <StrictMode>
    <App queryClient={queryClient} router={router} />
  </StrictMode>,
)
