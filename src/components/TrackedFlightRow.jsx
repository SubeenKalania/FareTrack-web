import { useState } from "react";
import Button from "./Button";
import FlightLegs from "./FlightLegs";

function TrackedFlightRow({ flightNo, from, to, departs, tracked, now, change, legs, onStop }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <div
        className="gap-8 py-5 grid grid-cols-[1fr_1.5fr_2fr_1fr_1fr_2fr_60px] items-center font-inter text-gray-400 text-lg cursor-pointer"
        onClick={() => {
          setIsOpen(!isOpen);
        }}
      >
        <div>{flightNo}</div>
        <div>
          <span className="text-gray-200 font-semibold">{from}</span>{" "}
          <span>→</span>{" "}
          <span className="text-gray-200 font-semibold">{to}</span>
        </div>
        <div>{departs}</div>
        <div className="text-right">${tracked}</div>
        <div className="text-right text-gray-200">${now}</div>
        <div>
          <span className="text-emerald-400">↓ ${change}</span>
        </div>
        <div className="flex justify-end">
          <button
            type="button"
            aria-label={isOpen ? "Hide flight details" : "Show flight details"}
            aria-expanded={isOpen}
            className="text-gray-400 cursor-pointer"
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

      <div
        className={
          "grid transition-all duration-300 " +
          (isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")
        }
      >
        <div className="overflow-hidden">
          <div className="mb-6 bg-surfaceColor border border-gray-800 rounded-2xl p-6 font-inter">
            {legs ? <FlightLegs legs={legs} /> : null}
            <div className="flex justify-end mt-5">
              <Button text="Stop Tracking" variant="secondary" onClick={onStop} />
            </div>
          </div>
        </div>
      </div>

      <div className="h-px bg-gray-900"></div>
    </>
  );
}

export default TrackedFlightRow;