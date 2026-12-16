import './globals.css';
export const metadata={title:'SkyBlock Atlas Wiki',description:'Hypixel SkyBlock progression and activity reference for Standard and Ironman profiles.'};
export default function RootLayout({children}){
 return <html lang="en" suppressHydrationWarning><body>{children}</body></html>;
}
