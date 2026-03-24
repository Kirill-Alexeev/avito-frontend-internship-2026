import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AdsListPage } from '@pages/ads-list/AdsListPage'
import { AdDetailPage } from '@pages/ad-detail/AdDetailPage'
import { AdEditPage } from '@pages/ad-edit/AdEditPage'

export const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/ads" element={<AdsListPage />} />
        <Route path="/ads/:id" element={<AdDetailPage />} />
        <Route path="/ads/:id/edit" element={<AdEditPage />} />
        <Route path="/" element={<AdsListPage />} />
      </Routes>
    </BrowserRouter>
  )
}