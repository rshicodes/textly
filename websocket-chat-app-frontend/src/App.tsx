import { useState } from "react";
import Landing from "./components/Landing";
import ChatBox from "./components/ChatBox";

const App = () => {
  const [session, setSession] = useState<{ name: string; roomId: string } | null>(null);

  if (!session) {
    return (
      <Landing
        onCreate={(name) => setSession({ name, roomId: "new" })}
        onJoin={(name, roomId) => setSession({ name, roomId })}
      />
    );
  }

  return <ChatBox name={session.name} roomId={session.roomId} onLeave={() => setSession(null)} />;
};

export default App;