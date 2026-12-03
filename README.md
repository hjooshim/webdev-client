This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Run Assignment 6 locally

Check out `ch6` in both this repo and the
[Express server](https://github.com/hjooshim/webdev-server/tree/ch6).
Start MongoDB and follow the server README to configure its connection. Run
`npm ci` and `npm run dev` in both repositories with Node.js 22 or later.

Open [Lab 6](http://localhost:3000/labs/lab6) for the connection, todo, and
user query exercises. The [Dashboard](http://localhost:3000/dashboard)
uses the same server for courses, enrollments, modules, and assignments.

Run `node scripts/verify-a6.mjs` to check the Lab 6 page and MongoDB-backed
API workflows. Set `A6_BASE_URL` to check the public preview.

On Vercel, set `NEXT_PUBLIC_HTTP_SERVER` for the `ch6` preview to the HTTPS
origin of the separate A6 Render service, then redeploy the preview.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
