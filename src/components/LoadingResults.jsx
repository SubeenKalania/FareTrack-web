import SkeletonRow from "./SkeletonRow";

function LoadingResults() {
  return (
    <div role="status" aria-label="Searching flights">
      <div className="flex items-center gap-2.5 pb-4 text-mutedColor]">
        <div className="w-4 h-4 rounded-full border-2 border-gray-700 border-t-accentColor animate-spin motion-reduce:animate-none"></div>
        Searching flights
      </div>

      <div className="grid grid-cols-[160px_200px_240px_100px_120px] justify-between text-left text-mutedColor] pt-4 border-b pb-6 border-[#2a303c]">
        <div>Flight</div>
        <div>Route</div>
        <div>Time</div>
        <div className="text-right">Price</div>
        <div></div>
      </div>

      <SkeletonRow />
      <SkeletonRow />
      <SkeletonRow />
    </div>
  );
}

export default LoadingResults;