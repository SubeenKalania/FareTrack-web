import FlightRow from "../components/FlightRow";

function PlayGround(){
    return(
        <>
        <div className="grid grid-cols-[160px_200px_240px_100px_120px] justify-between text-left text-mutedColor] pt-4 border-b pb-6 border-[#2a303c]">
                  <div>Flight</div>
                  <div>Route</div>
                  <div>Time</div>
                  <div className="text-right">Price</div>
                  <div></div>
        </div>
        <div className="grid grid-cols-[160px_200px_240px_100px_120px] justify-between text-left text-mutedColor] pt-4 border-b pb-6 border-[#2a303c]">
            <div className="flex flex-col gap-2">
                <div className="h-3 w-3/4 rounded-md bg-[#1e232c] animate-pulse"></div>
                <div className="h-2.5 w-1/2 rounded-md bg-[#1e232c] animate-pulse"></div>
            </div>
             <div className="flex flex-col gap-2">
                <div className="h-3 w-3/4 rounded-md bg-[#1e232c] animate-pulse"></div>
                <div className="h-2.5 w-1/2 rounded-md bg-[#1e232c] animate-pulse"></div>
            </div>
             <div className="flex flex-col gap-2">
                <div className="h-3 w-3/4 rounded-md bg-[#1e232c] animate-pulse"></div>
                <div className="h-2.5 w-1/2 rounded-md bg-[#1e232c] animate-pulse"></div>
            </div>
             <div className="flex flex-col gap-2">
                <div className="h-3 w-3/4 rounded-md bg-[#1e232c] animate-pulse"></div>
                <div className="h-2.5 w-1/2 rounded-md bg-[#1e232c] animate-pulse"></div>
            </div>
             <div className="flex flex-col gap-2">
                <div className="h-3 w-3/4 rounded-md bg-[#1e232c] animate-pulse"></div>
                <div className="h-2.5 w-1/2 rounded-md bg-[#1e232c] animate-pulse"></div>
            </div>

        </div>
                
        
        </>
    )

}

export default PlayGround;