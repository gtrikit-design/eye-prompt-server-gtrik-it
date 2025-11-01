# Eye Prompt Generate — Backend API

A small Node.js server that takes an image URL and returns an **AI-guessed original prompt** using OpenAI's vision model.

---

## 🚀 Deploy on Railway (simple steps)

1. Create an account → [https://railway.app](https://railway.app)
2. Create a new project → "Deploy from GitHub"
3. Push this folder (`eye-prompt-server`) to GitHub.
4. In Railway "Variables", add:

   ```
   OPENAI_API_KEY=sk-your-key
   OPENAI_MODEL=gpt-4o-mini-vision
   PORT=8787
   ```

5. Deploy and note your public URL like:
   ```
   https://eye-prompt-production.up.railway.app
   ```

6. Use that URL inside your Chrome extension’s `content_script.js`:
   ```js
   const response = await fetch('https://eye-prompt-production.up.railway.app/generate-prompt', {
     method: 'POST',
     headers: { 'Content-Type': 'application/json' },
     body: JSON.stringify({ imageUrl })
   });
   const data = await response.json();
   panel.querySelector('#eye-prompt-text').innerText = data.prompt || 'No prompt found.';
   ```

---

✅ Now your Chrome extension can click the eye icon on any image and instantly show the AI-guessed original prompt!
