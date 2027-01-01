# ZeroFrame website

[English](https://zeroframe.network/) · [العربية](https://zeroframe.network/ar/) · [Pricing](https://zeroframe.network/pricing#plans)

This repository contains the public browser files and HTTP routing for ZeroFrame. The site introduces on-premises network detection and response through a simulated investigation, 147 capabilities, and a comparison of the Observe, Defend and Fabric editions.

## Preview locally

From the repository root, run the following command with Python 3 installed.

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory site
```

Open [English](http://127.0.0.1:8080/) or [العربية](http://127.0.0.1:8080/ar/). Serve `site/` at the domain root so asset paths resolve correctly.

The interactive training sessions and enquiry forms require hosted services. Use the [guided demo](https://zeroframe.network/demo) or [contact page](https://zeroframe.network/contact#request) on the live website for those workflows.

For enquiries, email [info@zeroframe.network](mailto:info@zeroframe.network).

## Production

Cloudflare builds the website from this repository. The two interactive routes use a private Worker service binding. Static file servers are suitable for checking the layouts but cannot run a session or save an enquiry. Website service code, database contents and credentials are outside this repository.
