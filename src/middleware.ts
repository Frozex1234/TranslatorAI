import { withAuth } from 'next-auth/middleware';

export default withAuth({
    pages: {
        signIn: '/login',
    },
});

export const config = {
    matcher: [
        '/sets/:path*',
        '/api/sets/:path*',
        '/api/words/:path*',
        '/api/progress/:path*',
        '/api/review/:path*',
        '/api/scan/:path*',
    ],
};
