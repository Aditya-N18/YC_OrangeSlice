import { Routes, Route } from "react-router-dom"
import { Layout } from "@/components/Layout"
import { Inbox } from "@/routes/Inbox"
import { CustomerDetail } from "@/routes/CustomerDetail"

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Inbox />} />
        <Route path="/customers/:slug" element={<CustomerDetail />} />
      </Routes>
    </Layout>
  )
}
