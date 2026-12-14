# FoodHub PWA

A static, installable ordering menu for FoodHub - House of Silog Street. It runs without a paid app-store account or third-party JavaScript/CDN. Customers can browse and build an order offline after the first visit; sending an order still uses their SMS app or phone service.

## Run locally

Serve this directory over HTTP (service workers do not work from `file://`):

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Publish for free

Upload the contents of this directory to a GitHub repository and enable **Settings → Pages → Deploy from a branch**, selecting the branch and `/ (root)`. GitHub Pages will provide a public HTTPS link; share that link with customers. HTTPS is required for install and offline support outside localhost.

Orders are prepared as a message and are not submitted to a restaurant server. Customers must send the SMS themselves; this keeps the app static and free to host.
