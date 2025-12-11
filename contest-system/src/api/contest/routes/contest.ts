export default {
    routes: [
        {
            method: 'GET',
            path: '/contests',
            handler: 'contest.find',
            config: {
                policies: [],
                middlewares: [],
            },
        },
        {
            method: 'GET',
            path: '/contests/:id',
            handler: 'contest.findOne',
            config: {
                policies: [],
                middlewares: [],
            },
        },
        {
            method: 'POST',
            path: '/contests/:id/join',
            handler: 'contest.join',
            config: {
                policies: [],
                middlewares: [],
            },
        },
        {
            method: 'POST',
            path: '/contests/:id/submit',
            handler: 'contest.submit',
            config: {
                policies: [],
                middlewares: [],
            },
        },
        {
            method: 'POST',
            path: '/contests',
            handler: 'contest.create',
            config: {
                policies: ['global::isAdmin'],
                middlewares: [],
            },
        },
        {
            method: 'PUT',
            path: '/contests/:id',
            handler: 'contest.update',
            config: {
                policies: ['global::isAdmin'],
                middlewares: [],
            },
        },
        {
            method: 'DELETE',
            path: '/contests/:id',
            handler: 'contest.delete',
            config: {
                policies: ['global::isAdmin'],
                middlewares: [],
            },
        },
    ],
};
