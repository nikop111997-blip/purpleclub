import DistributeKitPage from "@/component/Operation";
import SuperCoachScanPage from "@/component/ScanPage";



export default async function AssignedCoachScanRoute({params}) {
    const {eventId} =  await params
    
  return <DistributeKitPage eventId={eventId} />;
}
