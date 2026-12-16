import './globals.css';

export const metadata = {
  title: 'SkyBlock Atlas | Progression knowledge base',
  description: 'A self-hosted Hypixel SkyBlock progression reference for Standard and Ironman profiles.',
};

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
