import {flights} from "../data/mockData";

const FAKE_FAIL=false;

export function searchFlights(from, to){
    return new Promise((resolve, reject)=> {
        setTimeout(()=>{
            if(FAKE_FAIL){
                reject(new Error("Could not load flights"));
            }else{
               const matches = flights.filter((flight)=> {
                return flight.from === from && flight.to === to;
               });
               resolve(matches);
            }
        }, 900);
    })
}