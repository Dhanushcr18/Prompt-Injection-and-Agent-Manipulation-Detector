import { Routes, Route } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Landing } from './pages/Landing'
import { Demo } from './pages/Demo'
import { Scanner } from './pages/Scanner'
import { Session } from './pages/Session'
import { Benchmarks } from './pages/Benchmarks'
import { Architecture } from './pages/Architecture'
import { Attacks } from './pages/Attacks'
import { NotFound } from './pages/NotFound'

export function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/demo" element={<Demo />} />
        <Route path="/scan" element={<Scanner />} />
        <Route path="/session" element={<Session />} />
        <Route path="/benchmarks" element={<Benchmarks />} />
        <Route path="/architecture" element={<Architecture />} />
        <Route path="/attacks" element={<Attacks />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  )
}

export default App