import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'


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
    <App />
   </StrictMode>,
)
