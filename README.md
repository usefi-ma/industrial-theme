# NeruNook Industrial

A fictional industrial website concept designed by [NeruNook Digital Studio](https://nerunook.com/) for portfolio and marketing presentations.

The website showcases welding, metal fabrication, and manufacturing services through illustrative content. Project concepts and sample testimonials are fictional, and photographs are AI-generated illustrations. NeruNook Industrial is not an operating industrial company.

## Project structure

```text
public/
  index.html
  assets/
    css/
    js/
    images/
    fonts/
    vendor/bootstrap/
```

The website uses HTML, CSS, Bootstrap, vanilla JavaScript, and locally hosted Montserrat fonts. No build step is required.

## Local preview

Serve `public/` as the document root. With Python 3 installed, run this command from the repository root:

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory public
```

Open [http://127.0.0.1:8000/](http://127.0.0.1:8000/) in a browser.

## Website hosting

Animations are temporarily disabled by `data-motion="off"` on the `<html>` element in `public/index.html`. Set it to `data-motion="on"` and reload to restore the original entrance effects, smooth scrolling, carousel transitions, and automatic slideshows. Manual carousel controls remain available while motion is disabled.

[Open the public website](https://usefi-ma.github.io/industrial-theme/).

The website entry point is `public/index.html`. The [GitHub Pages workflow](.github/workflows/deploy-pages.yml) deploys only the **contents of `public/`**. Changes pushed to `main` that affect the website trigger a deployment; the workflow can also be run manually from GitHub Actions.

The existing `noindex, nofollow` directive is retained. Search indexing should remain disabled until separately approved.

## Local records

Private provenance records, original generation masters, and review screenshots remain local under `private/`, which is excluded from Git. They are not required to run the website. `README.txt` provides the local project inventory.

## Third-party notices

- [Bootstrap MIT license](public/assets/vendor/bootstrap/LICENSE)
- [Montserrat SIL Open Font License](public/assets/fonts/OFL-Montserrat.txt)
