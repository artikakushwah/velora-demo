# VELORA static demo (for Vercel / Netlify)

Design demo only: no backend, no admin, no database. Cart and checkout work in demo mode (the order stays in the visitor's browser).

1. Copy your photos into `images/` (hero.jpg, men.jpg, women.jpg, unisex.jpg, lookbook.jpg, p1.jpg ... p4.jpg).
2. Check `index.html` is at the ROOT of this folder (not inside another folder).
3. Deploy:
   - GitHub: upload this folder to a new repo, then on vercel.com: Add New > Project > Import, Framework "Other", Deploy.
   - CLI: `npm i -g vercel`, `cd` into this folder, `vercel`, then `vercel --prod` for the public link.
4. Send the `--prod` / production link to your friend.

Do NOT add the `backend/` folder or `admin.html` here: Vercel would make them public.
