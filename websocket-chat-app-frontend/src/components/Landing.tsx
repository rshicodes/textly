import { useState } from "react";

interface LandingProps {
  onCreate: (name: string) => void;
  onJoin: (name: string, roomId: string) => void;
}

const Landing = ({ onCreate, onJoin }: LandingProps) => {
  const [name, setName] = useState("");
  const [roomCode, setRoomCode] = useState("");

  return (
    <div className="h-screen bg-black flex justify-center items-center">
      <div className="w-[35vw] rounded-2xl border-1 border-gray-500 p-4">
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

        <div className="px-4 flex flex-col gap-3">
          <input
            className="text-white rounded-sm border-1 py-3 px-3 font-code text-sm border-gray-500 bg-transparent"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <button
            disabled={!name}
            onClick={() => onCreate(name)}
            className="bg-white disabled:opacity-40 font-code py-3 px-5 text-sm font-bold rounded-sm"
          >
            Create New Room
          </button>

          <div className="flex gap-2">
            <input
              className="text-white flex-1 rounded-sm border-1 py-3 px-3 font-code text-sm border-gray-500 bg-transparent"
              placeholder="Enter Room Code"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
            />
            <button
              disabled={!name || !roomCode}
              onClick={() => onJoin(name, roomCode)}
              className="bg-white disabled:opacity-40 font-code py-3 px-5 text-sm font-bold rounded-sm"
            >
              Join Room
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Landing;