import { useState } from "react";
import Button from "./Button";

function FlightRow({
  flightNo,
  airline,
  from,
  to,
  fromCity,
  toCity,
  departTime,
  arriveTime,
  duration,
  stops,
  price,
  priceDrop,
  isTracked,
  onToggle,
  arrivalDayOffset,
  legs
}) {
  const [isOpen, setIsOpen] = useState(false);

  let stopsText = "Nonstop";
  if (stops === 1) {
    stopsText = "1 stop";
  } else if (stops > 1) {
    stopsText = stops + " stops";
  }

  return (
    <div className="border-b border-gray-600">
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="items-center grid grid-cols-[160px_200px_240px_100px_120px] justify-between text-left text-gray-500 pt-5 pb-5 cursor-pointer"
      >
        <div className="flex flex-col">
          <span className="font-mono text-lg text-white">{flightNo}</span>
          <span className="text-sm">{airline}</span>
        </div>

        <div className="flex flex-col">
          <div className="font-mono text-lg">
            <span className="text-white font-semibold">{from}</span>{" "}
            <span>→</span> <span className="text-white font-semibold">{to}</span>
          </div>
          <span className="text-sm">
            {fromCity} to {toCity}
          </span>
        </div>

        <div className="flex flex-col">
          <span className="text-lg text-white">
            {departTime} → {arriveTime}
            {arrivalDayOffset > 0 && (
              <sup className="text-xs text-gray-500 ml-1">+{arrivalDayOffset}</sup>
            )}
          </span>
          <span className="text-sm">
            {duration} · {stopsText}
          </span>
        </div>

        <div className="flex flex-col items-end">
          <span className="text-white font-semibold text-lg">${price}</span>
          {priceDrop > 0 && (
            <span className="text-emerald-400 font-semibold text-sm">
              ↓ ${priceDrop} Today
            </span>
          )}
          {isTracked && (
            <span className="flex items-center gap-1.5 text-buttonBg text-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-buttonBg animate-pulse"></span>
              Tracking
            </span>
          )}
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            aria-expanded={isOpen}
            aria-label={isOpen ? "Hide flight details" : "Show flight details"}
            className="w-10 h-10 flex items-center justify-center rounded-xl text-gray-400 hover:bg-gray-800 hover:text-white cursor-pointer"
          >
            <svg
              className={"transition-transform duration-300 " + (isOpen ? "rotate-180" : "")}
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
        </div>
      </div>

      {legs && (
        <div
          className={
            "grid transition-all duration-300 " +
            (isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")
          }
        >
          <div className="overflow-hidden">
            <div className="pb-6">
              <div className="rounded-2xl border border-gray-800 bg-surfaceColor p-5 flex flex-col gap-5">
                {legs.map((leg, index) => (
                  <div key={leg.flightNo + index}>
                    <div className="flex gap-4">
                      <div className="flex flex-col items-center pt-2">
                        <div className="w-2 h-2 rounded-full bg-gray-500"></div>
                        <div className="flex-1 w-px bg-gray-700 my-1"></div>
                        <div className="w-2 h-2 rounded-full bg-gray-500"></div>
                      </div>
                      <div className="flex flex-col gap-2 flex-1">
                        <div className="text-white">
                          {leg.departTime} · {leg.fromName} ({leg.from})
                        </div>
                        <div className="text-sm text-gray-500">
                          Travel time: {leg.duration}
                        </div>
                        <div className="text-white">
                          {leg.arriveTime}
                          {leg.arriveDayOffset > 0 && (
                            <sup className="text-xs text-gray-500 ml-1">+{leg.arriveDayOffset}</sup>
                          )}{" "}
                          · {leg.toName} ({leg.to})
                        </div>
                        <div className="text-sm text-gray-500">
                          {leg.airline} · {leg.flightNo} · {leg.airplane}
                        </div>
                      </div>
                    </div>
                    {leg.layover !== "" && (
                      <div className="mt-5 pt-4 border-t border-gray-800 text-sm text-gray-400">
                        {leg.layover}
                      </div>
                    )}
                  </div>
                ))}

                <div className="flex justify-end">
                  {isTracked ? (
                    <button
                      onClick={onToggle}
                      className="flex justify-center items-center gap-2 cursor-pointer border border-buttonBg text-buttonBg hover:bg-buttonBg/10 px-4 h-10 rounded-xl"
                    >
                      <div className="w-2 h-2 rounded-full bg-buttonBg animate-pulse"></div>
                      <span>Tracking</span>
                    </button>
                  ) : (
                    <Button text="Track flight" variant="primary" onClick={onToggle} />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default FlightRow;