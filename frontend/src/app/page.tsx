import Head from "next/head";
import Chat from "../components/Chat";

export default function Home() {
  return (
    <>
      <Head>
        <title>WebSocket Chat</title>
        <meta name="description" content="Real-time chat using WebSockets" />
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
        />
      </Head>

      <main className="bg-gray-100 min-h-screen flex items-center justify-center p-4">
        <Chat />
      </main>
    </>
  );
}
