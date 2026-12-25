# aayushshrma.me

My portfolio, drawn as a night-sky risograph poster: a rocket flies the page as you scroll and lands at Contact.

**Stack:** plain HTML, CSS and JavaScript. No build step, no dependencies.

```bash
python -m http.server 5507   # then open http://localhost:5507
```

- Page and all the words: `index.html`
- Look and animations: `style.css`
- Intro, scroll reveals and the rocket's flight path: `script.js`
- The Seek search bar also lives in `script.js`. `/img` reads each screenshot's `data-text`; `/pdf` reads `assets/resume.txt`, so update that file whenever `resume.pdf` changes
- Hosting and security headers (CSP, HSTS, etc.): `vercel.json`

Add `?intro` to the URL to replay the launch intro (it plays once per browser tab).

Code is MIT; written content, screenshots, resume and avatar are not. See [LICENSE](LICENSE).
