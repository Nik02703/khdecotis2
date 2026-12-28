import './globals.css';
import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';
import WhatsAppFloat from '@/components/common/WhatsAppFloat';
import { CartProvider } from '@/context/CartContext';
import { WishlistProvider } from '@/context/WishlistContext';
import { OrderProvider } from '@/context/OrderContext';
import { ProductProvider } from '@/context/ProductContext';
import { MessageProvider } from '@/context/MessageContext';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';
import WelcomePopup from '@/components/common/WelcomePopup';
import localFont from 'next/font/local';

const manrope = localFont({
  src: './fonts/Manrope-Variable.woff2',
  weight: '400 800',
  variable: '--font-manrope',
  display: 'swap',
});

const inter = localFont({
  src: './fonts/Inter-Variable.woff2',
  weight: '400 700',
  variable: '--font-inter',
  display: 'swap',
});

export const metadata = {
  title: 'KH Decotis – Style Up Your Space',
  description: 'Buy Home Decorative Items & essentials Online. Choose from a wide range of premium home decor products at KH Decotis.',
  icons: {
    icon: [
      { url: '/icon.png', sizes: '512x512', type: 'image/png' },
      { url: '/favicon.ico', sizes: 'any' }
    ],
    apple: '/apple-icon.png'
  }
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${manrope.variable} ${inter.variable}`}>
      <body className={`${manrope.variable} ${inter.variable}`}>
        <AuthProvider>
          <MessageProvider>
            <ProductProvider>
              <OrderProvider>
                <CartProvider>
                  <WishlistProvider>
                    <ToastProvider>
                      <Header />
                      <main>{children}</main>
                      <Footer />
                      <WhatsAppFloat />
                      <WelcomePopup />
                    </ToastProvider>
                  </WishlistProvider>
                </CartProvider>
              </OrderProvider>
            </ProductProvider>
          </MessageProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
