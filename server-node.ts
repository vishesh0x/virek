import 'dotenv/config';
import { createExpressApp } from './server.ts';

const port = Number(process.env.PORT) || 3000;
const app = await createExpressApp({ serveAssets: true, useLocalStorage: true });

app.listen(port, '0.0.0.0', () => {
  console.log(`Virek server listening on http://localhost:${port}`);
});
