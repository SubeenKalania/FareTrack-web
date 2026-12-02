function Dot() {
  return <div className="absolute left-0 w-[11px] h-[11px] rounded-full bg-gray-500"></div>;
}

function FlightLegs({ legs }) {
  return (
    <div className="flex flex-col">
      {legs.map((leg, index) => (
        <div key={leg.flightNo + index}>
          <div className="relative pl-8">
            <div className="absolute left-[5px] top-2 bottom-2 w-px bg-gray-600"></div>
            <div className="absolute left-0 top-1.5">
              <Dot />
            </div>
            <div className="absolute left-0 bottom-1.5">
              <Dot />
            </div>

            <div className="text-white">
              {leg.departTime} · {leg.fromName} ({leg.from})
            </div>
            <div className="text-sm text-gray-500 py-2">
              Travel time: {leg.duration}
            </div>
            <div className="text-white">
              {leg.arriveTime}
              {leg.arriveDayOffset > 0 && (
                <span className="text-amber-400 text-xs align-top">
                  {" "}+{leg.arriveDayOffset}
                </span>
              )}{" "}
              · {leg.toName} ({leg.to})
            </div>
            <div className="text-sm text-gray-500 pt-2">
              {leg.airline} · {leg.flightNo} · {leg.airplane}
            </div>
          </div>

          {leg.layover !== "" && (
            <div className="pl-8 py-3 text-sm text-amber-400">{leg.layover}</div>
          )}
        </div>
      ))}
    </div>
  );
}

export default FlightLegs;