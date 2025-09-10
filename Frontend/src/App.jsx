import React, { useState, useEffect, useRef } from "react";

export default function ChatApp() {
  const [ws, setWs] = useState(null);
  const [roomId, setRoomId] = useState("");
  const [joined, setJoined] = useState(false);
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);
  const inputRef = useRef();

  useEffect(() => {
    const socket = new WebSocket("ws://localhost:8080");
    setWs(socket);

    socket.onmessage = (event) => {
      setChat((prev) => [...prev, { sender: "other", text: event.data }]);
    };

    return () => socket.close();
  }, []);

  const handleJoin = () => {
    if (ws && roomId) {
      ws.send(
        JSON.stringify({
          type: "join",
          payload: { roomId },
        })
      );
      setJoined(true);
    }
  };

  const handleSend = () => {
    if (ws && message.trim() !== "") {
      ws.send(
        JSON.stringify({
          type: "chat",
          payload: { message, roomId },
        })
      );
      setChat((prev) => [...prev, { sender: "me", text: message }]);
      setMessage("");
      inputRef.current.focus();
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
      {!joined ? (
        <div className="bg-white p-6 rounded-2xl shadow-md w-80">
          <h2 className="text-xl font-bold mb-4 text-center">Join a Room</h2>
          <input
            type="text"
            placeholder="Enter Room ID"
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
            className="w-full border rounded-lg p-2 mb-4"
          />
          <button
            onClick={handleJoin}
            className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600"
          >
            Join
          </button>
        </div>
      ) : (
        <div className="bg-white p-6 rounded-2xl shadow-md w-full max-w-md flex flex-col">
          <h2 className="text-lg font-semibold mb-4">Room: {roomId}</h2>
          <div className="flex-1 border rounded-lg p-3 mb-3 overflow-y-auto h-80">
            {chat.map((msg, i) => (
              <div
                key={i}
                className={`mb-2 p-2 rounded-lg w-fit max-w-[70%] ${
                  msg.sender === "me"
                    ? "bg-blue-500 text-white ml-auto"
                    : "bg-gray-200"
                }`}
              >
                {msg.text}
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              ref={inputRef}
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type message..."
              className="flex-1 border rounded-lg p-2"
            />
            <button
              onClick={handleSend}
              className="bg-green-500 text-white px-4 rounded-lg hover:bg-green-600"
            >
              Send
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
