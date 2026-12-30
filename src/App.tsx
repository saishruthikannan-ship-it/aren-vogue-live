import { useEffect, useState } from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomeView } from './views/HomeView';
import { CollectionView } from './views/CollectionView';
import { ProductView } from './views/ProductView';
import { BagView } from './views/BagView';
import { CheckoutView } from './views/CheckoutView';
import { OrderView, ReturnView } from './views/OrderReturnViews';
import { AccountView, LoginView } from './views/AccountViews';
import { InfoView } from './views/InfoView';

interface ParsedRoute {
  path: string;
  query: Record<string, string>;
}

function parseHash(): ParsedRoute {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const [pathPart, qsPart = ''] = raw.split('?');
  const query: Record<string, string> = {};
  qsPart.split('&').forEach((kv) => {
    if (!kv) return;
    const [k, v = ''] = kv.split('=');
    query[k] = decodeURIComponent(v);
  });
  return { path: pathPart || '/', query };
}

function StoreShell() {
  const [route, setRoute] = useState<ParsedRoute>(() => parseHash());
  const { toastMessage } = useStore();

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHash());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const isCheckout = route.path === '/checkout';

  const renderPage = () => {
    if (route.path === '/' || route.path === '') return <HomeView />;
    if (route.path === '/collection') return <CollectionView query={route.query} />;

    const productMatch = route.path.match(/^\/product\/([^/]+)$/);
    if (productMatch) return <ProductView slug={decodeURIComponent(productMatch[1])} />;

    if (route.path === '/bag') return <BagView />;
    if (isCheckout) return <CheckoutView />;

    const orderMatch = route.path.match(/^\/order\/([^/]+)$/);
    if (orderMatch) return <OrderView orderId={decodeURIComponent(orderMatch[1])} />;

    const returnMatch = route.path.match(/^\/return\/([^/]+)$/);
    if (returnMatch) return <ReturnView orderId={decodeURIComponent(returnMatch[1])} />;

    const infoMatch = route.path.match(/^\/info\/([^/]+)$/);
    if (infoMatch) return <InfoView slug={decodeURIComponent(infoMatch[1])} />;

    if (route.path === '/login') return <LoginView />;

    const accountMatch = route.path.match(/^\/account(?:\/([a-z]+))?$/);
    if (accountMatch) return <AccountView tab={accountMatch[1] || 'overview'} />;

    return (
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8 lg:px-12 py-16 text-center space-y-4">
        <h1 className="text-2xl font-semibold">We could not find that page</h1>
        <p className="text-sm text-[#6E5643]">The link may be outdated or moved.</p>
        <a
          href="#/collection"
          className="inline-flex px-6 py-3 rounded-[10px] bg-[#3C2415] text-[#F5F0E8] text-xs font-bold uppercase tracking-[0.06em]"
        >
          Back to shop
        </a>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F0E8] text-[#292522]">
      {!isCheckout && <Header />}
      <main id="main" className="flex-1">
        {renderPage()}
      </main>
      {!isCheckout && <Footer />}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed left-1/2 bottom-20 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-[#3C2415] text-[#F5F0E8] text-xs font-medium shadow-md"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <StoreShell />
    </StoreProvider>
  );
}
