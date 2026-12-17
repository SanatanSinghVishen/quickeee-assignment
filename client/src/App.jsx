import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ShopPage from './pages/ShopPage';
import ProductPage from './pages/ProductPage';
import BagPage from './pages/BagPage';
import CouponsPage from './pages/CouponsPage';
import CheckoutPage from './pages/CheckoutPage';

function PlaceholderRoute({ title }) {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16 text-center">
      <h1 className="font-editorial text-3xl font-semibold text-[#171614]">{title}</h1>
    </div>
  );
}

function App() {
  return (
    <StoreProvider>
      <Router>
        <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#171614]">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Navigate to="/shop" replace />} />
              <Route path="/shop" element={<ShopPage />} />
              <Route path="/products/:slug" element={<ProductPage />} />
              <Route path="/bag" element={<BagPage />} />
              <Route path="/coupons" element={<CouponsPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/order-success" element={<PlaceholderRoute title="Order Confirmed" />} />
              <Route path="*" element={<Navigate to="/shop" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </StoreProvider>
  );
}

export default App;
