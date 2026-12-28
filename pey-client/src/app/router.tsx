import { createBrowserRouter } from 'react-router'
import { AuctionDetailPage } from '../features/auctions/pages/AuctionDetailPage'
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
import { Layout } from './Layout'
import { NotFoundPage } from './NotFoundPage'

// Which address shows which page. Layout has no path of its own; it only wraps its children.
export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      // index = the page for the parent's own address, here "/".
      { index: true, element: <AuctionListPage /> },
      // ":id" matches any value; the page reads it with useParams.
      { path: 'auctions/:id', element: <AuctionDetailPage /> },
      {
        element: <GuestOnly />,
        children: [
          { path: 'login', element: <LoginPage /> },
          { path: 'register', element: <RegisterPage /> },
        ],
      },
      {
        element: <RequireLogin />,
        children: [
          { path: 'me/auctions', element: <MyAuctionsPage /> },
          { path: 'me/watchlist', element: <WatchlistPage /> },
          {
            element: <SellerOnly />,
            children: [
              { path: 'sell', element: <CreateAuctionPage /> },
              { path: 'auctions/:id/edit', element: <EditAuctionPage /> },
            ],
          },
        ],
      },
      { path: 'confirm-email', element: <ConfirmEmailPage /> },
      // "*" matches every address that nothing above matched.
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
