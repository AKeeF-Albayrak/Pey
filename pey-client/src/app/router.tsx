import { createBrowserRouter } from 'react-router'
import { AuctionListPage } from '../features/auctions/pages/AuctionListPage'
import { Layout } from './Layout'

// Which address shows which page. Layout has no path of its own; it only wraps its children.
export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      // index = the page for the parent's own address, here "/".
      { index: true, element: <AuctionListPage /> },
    ],
  },
])
