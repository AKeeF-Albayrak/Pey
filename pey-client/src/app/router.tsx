import { createBrowserRouter } from 'react-router'
import { AuctionDetailPage } from '../features/auctions/pages/AuctionDetailPage'
import { AuctionImagesPage } from '../features/auctions/pages/AuctionImagesPage'
import { AuctionListPage } from '../features/auctions/pages/AuctionListPage'
import { CreateAuctionPage } from '../features/auctions/pages/CreateAuctionPage'
import { EditAuctionPage } from '../features/auctions/pages/EditAuctionPage'
import { MyAuctionsPage } from '../features/auctions/pages/MyAuctionsPage'
import { WatchlistPage } from '../features/auctions/pages/WatchlistPage'
import { GuestOnly } from '../features/auth/components/GuestOnly'
import { RequireLogin } from '../features/auth/components/RequireLogin'
import { SellerOnly } from '../features/auth/components/SellerOnly'
import { ConfirmEmailPage } from '../features/auth/pages/ConfirmEmailPage'
import { LoginPage } from '../features/auth/pages/LoginPage'
import { RegisterPage } from '../features/auth/pages/RegisterPage'
import { MyBidsPage } from '../features/bidding/pages/MyBidsPage'
import { PaymentResultPage } from '../features/payments/pages/PaymentResultPage'
import { PaymentsPage } from '../features/payments/pages/PaymentsPage'
import { SearchPage } from '../features/search/pages/SearchPage'
import { CenteredLayout } from './CenteredLayout'
import { Layout } from './Layout'
import { NotFoundPage } from './NotFoundPage'

// Which address shows which page. An element without a path has no address of its own; it only wraps
// its children.
export const router = createBrowserRouter([
  {
    // Pages with the menu and the search box.
    element: <Layout />,
    children: [
      // index = the page for the parent's own address, here "/".
      { index: true, element: <AuctionListPage /> },
      { path: 'search', element: <SearchPage /> },
      // ":id" matches any value; the page reads it with useParams.
      { path: 'auctions/:id', element: <AuctionDetailPage /> },
      {
        element: <RequireLogin />,
        children: [
          { path: 'me/auctions', element: <MyAuctionsPage /> },
          { path: 'me/bids', element: <MyBidsPage /> },
          { path: 'me/watchlist', element: <WatchlistPage /> },
          { path: 'me/payments', element: <PaymentsPage /> },
          {
            element: <SellerOnly />,
            children: [
              { path: 'sell', element: <CreateAuctionPage /> },
              { path: 'auctions/:id/edit', element: <EditAuctionPage /> },
              { path: 'auctions/:id/images', element: <AuctionImagesPage /> },
            ],
          },
        ],
      },
    ],
  },
  {
    // Pages with only the logo and a card.
    element: <CenteredLayout />,
    children: [
      {
        element: <GuestOnly />,
        children: [
          { path: 'login', element: <LoginPage /> },
          { path: 'register', element: <RegisterPage /> },
        ],
      },
      { path: 'confirm-email', element: <ConfirmEmailPage /> },
      {
        element: <RequireLogin />,
        children: [{ path: 'payments/:id/result', element: <PaymentResultPage /> }],
      },
    ],
  },
  // "*" matches every address that nothing above matched.
  { path: '*', element: <NotFoundPage /> },
])
