import { useEffect, useRef, useState } from "react";

interface ChatBoxProps {
  name: string;
  roomId: string; // "new" for create flow, else an existing code
  onLeave: () => void;
}

interface ChatMessage {
  sender: string;
  message: string;
}

const ChatBox = ({ name, roomId: initialRoomId, onLeave }: ChatBoxProps) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [roomId, setRoomId] = useState(initialRoomId);
  const [userCount, setUserCount] = useState(1);
  const [maxUsers, setMaxUsers] = useState(2);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const ws = new WebSocket("ws://localhost:8080");
    wsRef.current = ws;

    ws.onopen = () => {
      if (initialRoomId === "new") {
        ws.send(JSON.stringify({ type: "create", payload: { name } }));
      } else {
        ws.send(JSON.stringify({ type: "join", payload: { name, roomId: initialRoomId } }));
      }
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);

      if (data.type === "joined") {
        setRoomId(data.payload.roomId);
        setUserCount(data.payload.count);
        setMaxUsers(data.payload.max);
      }
      if (data.type === "usercount") {
        setUserCount(data.payload.count);
        setMaxUsers(data.payload.max);
      }
      if (data.type === "chat") {
        setMessages((m) => [...m, { sender: data.payload.sender, message: data.payload.message }]);
      }
      if (data.type === "system") {
        setMessages((m) => [...m, { sender: "system", message: data.payload.message }]);
      }
      if (data.type === "error") {
        alert(data.payload.message);
        onLeave();
      }
    };

    return () => ws.close();
  }, []);

  const sendMessage = () => {
    if (!input.trim()) return;
    wsRef.current?.send(JSON.stringify({ type: "chat", payload: { message: input } }));
    setInput("");
  };

  return (
    <div className="h-screen bg-black flex justify-center items-center">
      <div className="h-[90vh] w-[35vw] rounded-2xl border-1 pl-3 border-gray-500">
        <h1 className="text-3xl font-code flex pb-1 gap-3 text-white py-5 px-4">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
            strokeWidth="1.5" stroke="currentColor" className="size-8">
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 0 1-.923 1.785A5.969 5.969 0 0 0 6 21c1.282 0 2.47-.402 3.445-1.087.81.22 1.668.337 2.555.337Z" />
          </svg>
          Real Time Chat
        </h1>
        <p className="text-gray-400 text-xs pl-5 pb-5 font-code">
          temporary room that expires after all users exit
        </p>
        <div className="rounded-sm w-[450px] mb-3 h-[35px] bg-[oklch(37.1%_0_none)]">
          <div className="py-2 text-white px-2 flex justify-between">
            <p className="font-code text-sm">Room Code: {roomId}</p>
            <p className="font-code text-sm">Users: {userCount}/{maxUsers}</p>
          </div>
        </div>
        <div className="h-[370px] border-1 font-code text-sm p-3 pt-5 border-gray-500 mr-3 rounded-sm overflow-y-auto">
          {messages.map((m, i) => {
  const isMe = m.sender === name;
  return (
    <div key={i} className={`mb-5 flex flex-col ${isMe ? "items-end" : "items-start"}`}>
      <span className="text-gray-400 text-xs block px-1">{isMe ? "You" : m.sender}</span>
      <span
        className={`p-2 rounded-xl max-w-[70%] break-words whitespace-pre-wrap ${
          isMe ? "bg-blue-500 text-white" : "bg-white text-black"
        }`}
      >
        {m.message}
      </span>
    </div>
  );
})}
        </div>
        <div>
          <input
            className="text-white mt-2 w-[373px] rounded-sm border-1 py-3 px-3 font-code text-sm border-gray-500"
            placeholder="Type a message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          />
          <button onClick={sendMessage} className="bg-white font-code py-3 px-5 text-sm font-bold ml-1 rounded-sm">
            Send
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatBox;