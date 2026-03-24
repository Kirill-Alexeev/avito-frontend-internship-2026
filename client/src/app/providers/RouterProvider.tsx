import { createBrowserRouter, RouterProvider as RP } from 'react-router-dom';

import App from '../../App';
import { AdsListPage } from '@pages/ads-list/AdsListPage';
import { AdDetailPage } from '@pages/ad-detail/AdDetailPage';
import { AdEditPage } from '@pages/ad-edit/AdEditPage';

const router = createBrowserRouter([
    {
        path: '/',
        element: <App />,
        children: [
            {
                index: true,
                element: <AdsListPage />,
            },
            {
                path: '/ads',
                element: <AdsListPage />,
            },
            {
                path: '/ads/:id',
                element: <AdDetailPage />,
            },
            {
                path: '/ads/:id/edit',
                element: <AdEditPage />,
            },
        ],
    },
]);

export function RouterProvider() {
    return <RP router={router} />;
}