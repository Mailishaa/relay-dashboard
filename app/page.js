"use client";

import { useEffect, useState } from "react";

const GROUP = "your_group";
const ID = "your_id";

export default function Home() {
  const [isOnline, setIsOnline] = useState(false);
  const [data, setData] = useState({
    temp: "--",
    hum: "--",
    relay1: "UNKNOWN",
    relay2: "UNKNOWN",
  });

  useEffect(() => {
    const i = setInterval(async () => {
      try {
        const res = await fetch("/api/iot");
        if (res.ok) {
          const resData = await res.json();
          setIsOnline(resData.isOnline);
          setData(resData);
        } else setIsOnline(false);
      } catch {
        setIsOnline(false);
      }
    }, 1000);
    return () => clearInterval(i);
  }, []);

  const sendCommand = (relay, action) =>
    fetch("/api/iot", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        topic: `${GROUP}/esp32/${ID}/commands/${relay}`,
        payload: action,
      }),
    });

  const handleToggle = (relay) => {
    const nextAction = data[relay] === "ON" ? "OFF" : "ON";
    sendCommand(relay, nextAction);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-16 flex justify-center items-center text-gray-800">
      <main className="relative w-full max-w-3xl bg-white border-4 border-gray-300 p-16 rounded-2xl shadow-xl space-y-12">
        {!isOnline && (
          <div className="absolute inset-0 z-50 flex items-center justify-center p-12 bg-black/5 rounded-2xl">
            <div className="bg-red-50 text-red-800 font-bold text-2xl px-12 py-6 border-4 border-dashed border-red-600 flex items-center gap-4 shadow-xl">
              <span>No Connection</span>
            </div>
          </div>
        )}

        <div className="flex justify-between items-center border-b-4 pb-6">
          <h1 className="font-bold text-4xl">Dashboard</h1>
          <span
            className={`px-6 py-2 text-xl font-bold rounded-lg ${isOnline ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
          >
            {isOnline ? "ONLINE" : "OFFLINE"}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-8">
          {["relay1", "relay2"].map((relay, idx) => {
            const isOn = data[relay] === "ON";
            return (
              <div
                key={relay}
                className="border-4 border-gray-200 p-10 rounded-xl bg-gray-50 flex flex-col items-center justify-between space-y-8"
              >
                <div className="flex justify-between w-full text-2xl font-bold px-2">
                  <span>RELAY {idx + 1}</span>
                </div>

                <button
                  disabled={!isOnline}
                  onClick={() => handleToggle(relay)}
                  className={`relative w-20 h-10 flex items-center px-1 rounded-full border border-gray-300 transition-colors duration-300 focus:outline-none disabled:opacity-40 ${
                    isOn ? "bg-green-600" : "bg-gray-300"
                  }`}
                >
                  <span
                    className={`absolute text-[10px] font-black text-white select-none transition-opacity duration-200 ${
                      isOn ? "left-3 opacity-100" : "right-3 opacity-0"
                    }`}
                  >
                    ON
                  </span>
                  <span
                    className={`absolute text-[10px] font-black text-gray-600 select-none transition-opacity duration-200 ${
                      isOn ? "left-3 opacity-0" : "right-3 opacity-100"
                    }`}
                  >
                    OFF
                  </span>

                  <div
                    className={`w-8 h-8 bg-white rounded-full shadow-md transform transition-transform duration-300 border border-gray-200 ${
                      isOn ? "translate-x-10" : "translate-x-0"
                    }`}
                  />
                </button>

                <div className="w-full text-left border-t-4 pt-6 border-gray-200 px-2 flex flex-col gap-2">
                  <span className="font-bold text-gray-500 uppercase tracking-wider text-lg">
                    STATUS:</span>
                  <span
                    className={`font-black tracking-wide text-2xl ${isOn && isOnline ? "text-green-600" : "text-gray-600"}`}
                  >
                    {isOnline ? data[relay] : "UNKNOWN"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-8 text-center">
          <div className="border-4 border-gray-200 p-8 rounded-xl bg-gray-50">
            <p className="text-lg text-gray-500 font-medium">TEMPERATURE</p>
            <p className="text-5xl font-bold text-blue-600 mt-2">
              {isOnline ? `${data.temp} °C` : "--"}
            </p>
          </div>
          <div className="border-4 border-gray-200 p-8 rounded-xl bg-gray-50">
            <p className="text-lg text-gray-500 font-medium">HUMIDITY</p>
            <p className="text-5xl font-bold text-blue-600 mt-2">
              {isOnline ? `${data.hum} %` : "--"}
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
